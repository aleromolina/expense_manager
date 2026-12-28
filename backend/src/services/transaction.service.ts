import { withTransaction } from "../config/transaction.js";
import { ConflictError, NotFoundError } from "../errors/app.error.js";
import { availableBalance, findTransactionById, findTransactionsByUserId, insertTransaction, isValidTransactionCategory, lockAccountsByIds, lockFindTransactionById, softDeleteTransaction, updateTransactionById } from "../repositories/transaction.repository.js";
import type { CreateTransaction, Transaction, UpdateTransaction } from "../types/transaction.js";
import { isLessThanOrEqual, addMoney, isGreaterThan, isNegative } from "../utils/money.js";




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


export const getTransactionsByUserId = async (userId: number): Promise<Transaction[]> => {
    return findTransactionsByUserId(userId);
};


export const updateTransaction = async (id: number, userId: number, data: UpdateTransaction): Promise<Transaction> => {

    return withTransaction(async (conn) => {

        const transaction = await lockFindTransactionById(conn, id, userId);

        if (!transaction) {
            throw new NotFoundError('La transaccion no existe');
        }

        const transactionAccount = data.account_id ?? transaction.account_id;
        const transactionType = data.type ?? transaction.type;
        const transactionCategory = data.category_id ?? transaction.category_id;
        const transactionAmount = data.amount ?? transaction.amount;

        const accountIds = [...new Set([
            transaction.account_id,
            transactionAccount
        ])];

        const accounts = await lockAccountsByIds(conn, accountIds, userId);

        if (accounts.length !== accountIds.length) {
            throw new NotFoundError('La cuenta no existe');
        }

        const isValidCategory = await isValidTransactionCategory(conn, userId, transactionType, transactionCategory);

        if (!isValidCategory) {
            throw new NotFoundError('La categoría no existe o no es válida para esta transacción');
        }

        const balanceNew = await availableBalance(conn, transactionAccount, userId, id);
        if (balanceNew === null) {
            throw new NotFoundError('La cuenta no existe');
        }

        if (transactionType === 'expense' && !isLessThanOrEqual(transactionAmount, balanceNew)) {
            throw new ConflictError('No tiene suficiente saldo para completar la operacion');
        }

        if (transactionType === 'income' && isNegative(addMoney(balanceNew, transactionAmount))) {
            throw new ConflictError('La operación dejaría el saldo de la cuenta en negativo');
        }

        if (transaction.account_id !== transactionAccount) {
            const balanceOld = await availableBalance(conn, transaction.account_id, userId, id);
            if (balanceOld === null || isGreaterThan("0", balanceOld)) {
                throw new ConflictError('La operación dejaría el saldo de la cuenta anterior en negativo');
            }
        }

        await updateTransactionById(conn, id, userId, data);
        const transactionUpdated = await findTransactionById(conn, id, userId);

        if (!transactionUpdated) {
            throw new NotFoundError('No se pudo recuperar la transaccion recien actualizada');
        }

        return transactionUpdated;
    });
};


export const deleteTransaction = async (id: number, userId: number): Promise<void> => {
    await withTransaction(async (conn) => {
        const transaction = await lockFindTransactionById(conn, id, userId);
        if (!transaction) {
            throw new NotFoundError('La transaccion no existe');
        }

        const accountId = [transaction.account_id]
        const account = await lockAccountsByIds(conn, accountId, userId);
        if (account.length !== 1) {
            throw new NotFoundError('La cuenta no existe');
        };

        const balance = await availableBalance(conn, transaction.account_id, userId, id);
        if (balance === null) {
            throw new NotFoundError('La cuenta no existe');
        }
        if (transaction.type === 'income' && isNegative(addMoney(balance, transaction.amount))) {
            throw new ConflictError('La operación dejaría el saldo de la cuenta en negativo');
        }


        const deleted = await softDeleteTransaction(conn, id, userId);

        if (!deleted) {
            throw new ConflictError('No se pudo eliminar la transacción');
        }
    })
}