import { withTransaction } from "../config/transaction.js";
import { ConflictError, NotFoundError } from "../errors/app.error.js";
import { availableBalance, findTransactionById, findTransactionsByUserId, insertTransaction, isValidTransactionCategory, lockAccountsByIds, lockFindTransactionById, softDeleteTransaction, updateTransactionById } from "../repositories/transaction.repository.js";
import type { CreateTransaction, Transaction, TransactionFilters, UpdateTransaction } from "../types/transaction.js";
import { isLessThanOrEqual, addMoney, isNegative, toDecimal } from "../utils/money.js";
import { isValidMoney } from "../validators/money.validator.js";





export const createTransaction = async (userId: number, data: CreateTransaction): Promise<Transaction> => {
    return withTransaction(async (conn) => {

        const accountId = [data.account_id]
        const account = await lockAccountsByIds(conn, accountId, userId);
        if (account.length !== 1) {
            throw new NotFoundError('La cuenta no existe');
        };

        const isValidCategory = await isValidTransactionCategory(conn, userId, data.type, data.category_id);
        if (!isValidCategory) {
            throw new NotFoundError('La categoría no existe o no es válida para esta transacción');
        }

        if (data.type === 'expense') {
            const balance = await availableBalance(conn, data.account_id, userId);
            if (balance === null || !isLessThanOrEqual(data.amount, balance)) {
                throw new ConflictError('No tiene suficiente saldo para completar la operacion');
            };
        }

        const id = await insertTransaction(conn, userId, data);
        const transaction = await findTransactionById(conn, id, userId);
        if (!transaction) {
            throw new NotFoundError('No se pudo recuperar la transaccion recien creada');
        }

        return transaction;
    });
};


const isValidUTCDate = (value: string): boolean => {
    const date = new Date(value);

    return (
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
        !Number.isNaN(date.getTime()) &&
        date.toISOString() === value
    );
};

const validateTransactionFilters = (filter: TransactionFilters): void => {

    if (filter.type !== undefined && filter.type !== 'expense' && filter.type !== 'income') {
        throw new ConflictError('El tipo de transacción no es válido');
    }

    if (filter.account_id !== undefined) {
        if (!Number.isSafeInteger(filter.account_id) || filter.account_id <= 0) {
            throw new ConflictError('El ID de la cuenta debe ser un entero positivo');
        }
    }

    if (filter.category_id !== undefined) {
        if (!Number.isSafeInteger(filter.category_id) || filter.category_id <= 0) {
            throw new ConflictError('El ID de la categoría debe ser un entero positivo');
        }
    }

    if (filter.description !== undefined) {
        if (filter.description.length > 255) {
            throw new ConflictError('La descripción no puede superar los 255 caracteres');
        }

        if (filter.description.length === 0) {
            throw new ConflictError('La descripción no puede estar vacía');
        }
    }

    if (filter.startDate !== undefined) {
        if (!isValidUTCDate(filter.startDate)) {
            throw new ConflictError('La fecha es invalida')
        }
    }

    if (filter.endDate !== undefined) {
        if (!isValidUTCDate(filter.endDate)) {
            throw new ConflictError('La fecha es invalida')
        }
    }


    if (filter.startDate !== undefined && filter.endDate !== undefined) {
        const startDate = new Date(filter.startDate);
        const endDate = new Date(filter.endDate);

        if (startDate > endDate) {
            throw new ConflictError('La fecha inicial no puede ser posterior a la fecha final');
        }
    }

    if (filter.minAmount !== undefined) {
        if (!isValidMoney(filter.minAmount, true)) {
            throw new ConflictError('El importe mínimo no tiene un formato válido');
        }
    }

    if (filter.maxAmount !== undefined) {
        if (!isValidMoney(filter.maxAmount, true)) {
            throw new ConflictError('El importe máximo no tiene un formato válido');
        }
    }

    if (filter.minAmount !== undefined && filter.maxAmount !== undefined) {
        if (!isLessThanOrEqual(filter.minAmount, filter.maxAmount)) {
            throw new ConflictError('El importe mínimo no puede superar al importe máximo');
        }
    }
}

export const getTransactionsByUserId = async (userId: number, filter?: TransactionFilters): Promise<Transaction[]> => {

    if (filter) {
        validateTransactionFilters(filter);
    }
    return findTransactionsByUserId(userId, filter);
};



export const updateTransaction = async (id: number, userId: number, data: UpdateTransaction): Promise<Transaction> => {

    return withTransaction(async (conn) => {

        //Consultar la transacción sin bloquearla para identificar su cuenta.
        const initialTransaction = await findTransactionById(conn, id, userId);

        if (!initialTransaction) {
            throw new NotFoundError('La transacción no existe');
        }

        //Identificar todas las cuentas que necesitaremos bloquear.
        const accountIds = [...new Set([
            initialTransaction.account_id,
            data.account_id ?? initialTransaction.account_id
        ])];

        // Bloquear las cuentas en orden ascendente.
        const accounts = await lockAccountsByIds(conn, accountIds, userId);

        if (accounts.length !== accountIds.length) {
            throw new NotFoundError('La cuenta no existe');
        }

        // Bloquear la transacción.
        const transaction = await lockFindTransactionById(conn, id, userId);

        if (!transaction) {
            throw new NotFoundError('La transacción no existe');
        }

        // Comprobar que la cuenta no haya cambiado mientras adquiríamos los bloqueos.
        if (transaction.account_id !== initialTransaction.account_id) {
            throw new ConflictError('La transacción fue modificada simultáneamente. Intente nuevamente');
        }

        const transactionAccount = data.account_id ?? transaction.account_id;
        const transactionType = data.type ?? transaction.type;
        const transactionCategory = data.category_id ?? transaction.category_id;
        const transactionAmount = data.amount ?? transaction.amount;

        // Validar la categoría.
        const isValidCategory = await isValidTransactionCategory(conn, userId, transactionType, transactionCategory);

        if (!isValidCategory) {
            throw new NotFoundError('La categoría no existe o no es válida para esta transacción');
        }

        // Consultar el saldo de la cuenta nueva excluyendo la transacción actual.
        const balanceNew = await availableBalance(conn, transactionAccount, userId, id);

        if (balanceNew === null) {
            throw new NotFoundError('La cuenta no existe');
        }

        if (transactionType === 'expense' && !isLessThanOrEqual(transactionAmount, balanceNew)) {
            throw new ConflictError('No tiene suficiente saldo para completar la operación');
        }

        if (transactionType === 'income' && isNegative(addMoney(balanceNew, transactionAmount))) {
            throw new ConflictError('La operación dejaría el saldo de la cuenta en negativo');
        }

        // Si cambiamos de cuenta, comprobar el saldo de la cuenta anterior.
        if (transaction.account_id !== transactionAccount) {

            const balanceOld = await availableBalance(conn, transaction.account_id, userId, id);

            if (balanceOld === null || isNegative(toDecimal(balanceOld))) {
                throw new ConflictError('La operación dejaría el saldo de la cuenta anterior en negativo');
            }
        }

        // Actualizar la transacción.
        const updated = await updateTransactionById(conn, id, userId, data);

        if (!updated) {
            throw new ConflictError('No se pudo actualizar la transacción');
        }

        const transactionUpdated = await findTransactionById(conn, id, userId);

        if (!transactionUpdated) {
            throw new NotFoundError('No se pudo recuperar la transacción actualizada');
        }

        return transactionUpdated;
    });
};




export const deleteTransaction = async (id: number, userId: number): Promise<void> => {

    await withTransaction(async (conn) => {

        // Consultar la transacción sin bloquearla.
        const initialTransaction = await findTransactionById(conn, id, userId);

        if (!initialTransaction) {
            throw new NotFoundError('La transacción no existe');
        }

        // Bloquear la cuenta.
        const account = await lockAccountsByIds(conn, [initialTransaction.account_id], userId);

        if (account.length !== 1) {
            throw new NotFoundError('La cuenta no existe');
        }

        // Bloquear la transacción.
        const transaction = await lockFindTransactionById(conn, id, userId);

        if (!transaction) {
            throw new NotFoundError('La transacción no existe');
        }

        // Verificar que la cuenta siga siendo la misma.
        if (transaction.account_id !== initialTransaction.account_id) {
            throw new ConflictError('La transacción fue modificada simultáneamente. Intente nuevamente');
        }

        // Calcular el saldo excluyendo la transacción.
        const balance = await availableBalance(conn, transaction.account_id, userId, id);

        if (balance === null) {
            throw new NotFoundError('La cuenta no existe');
        }

        if (isNegative(toDecimal(balance))) {
            throw new ConflictError('La operación dejaría el saldo de la cuenta en negativo');
        }

        // Eliminar lógicamente.
        const deleted = await softDeleteTransaction(conn, id, userId);

        if (!deleted) {
            throw new ConflictError('No se pudo eliminar la transacción');
        }
    });
};
