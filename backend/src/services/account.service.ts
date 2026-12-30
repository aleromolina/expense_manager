import { deleteAccountById, findAccountById, findAccountsByUserId, insertAccount, updateAccountById, lockAccountById, hasTransactionsWithConnection, hasTransfers, findAccountByIdWithConnection } from "../repositories/account.repository.js";
import type { CreateAccount, Account, UpdateAccount } from "../types/account.js";
import { ConflictError, NotFoundError } from "../errors/app.error.js";
import { withTransaction } from "../config/transaction.js";
import { isEqual } from "../utils/money.js";




export const createAccount = async (userId: number, data: CreateAccount): Promise<Account> => {
    try {
        const id = await insertAccount(userId, data);
        const account = await findAccountById(id, userId);

        if (!account) {
            throw new NotFoundError('No se pudo recuperar la cuenta recién creada');
        }

        return account;

    } catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string' && error.code === 'ER_DUP_ENTRY') {
            throw new ConflictError('Ya existe una cuenta con ese nombre');
        }
        throw error;
    }
};

//Filtrar cuentas por Usuario
export const getAccounts = async (userId: number): Promise<Account[]> => {
    return findAccountsByUserId(userId);
};

//filtrar una cuenta
export const getAccount = async (id: number, userId: number): Promise<Account> => {
    const account = await findAccountById(id, userId);
    if (account === null) {
        throw new NotFoundError('La cuenta no existe');
    }
    return account;
};

//Actualizar cuenta
export const updateAccount = async (id: number, userId: number, data: UpdateAccount): Promise<Account> => {
    try {

        return await withTransaction(async (conn) => {

            const account = await lockAccountById(conn, id, userId);
            if (!account) {
                throw new NotFoundError('La cuenta no existe');
            };

            const balanceChanged =
                data.initial_balance !== undefined &&
                !isEqual(data.initial_balance, account.initial_balance);

            if (balanceChanged && (await hasTransactionsWithConnection(conn,id, userId))) {
                throw new ConflictError('La cuenta tiene transacciones, no se puede modificar el saldo inicial');
            }

            await updateAccountById(conn, id, userId, data);

            const updated = await findAccountByIdWithConnection(conn, id, userId);
            if (!updated) {
                throw new NotFoundError('La cuenta no existe');
            }

            return updated;

        })
    } catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string' && error.code === 'ER_DUP_ENTRY') {
            throw new ConflictError('Ya existe una cuenta con ese nombre');
        }
        throw error;

    }
};


export const deleteAccount = async (id: number, userId: number): Promise<void> => {
    await withTransaction(async (conn) => {

        // Bloqueamos la cuenta para evitar operaciones concurrentes incompatibles.
        const account = await lockAccountById(conn, id, userId);

        if (!account) {
            throw new NotFoundError('La cuenta no existe');
        }

        // Comprobamos si existen transacciones asociadas a la cuenta.
        if (await hasTransactionsWithConnection(conn, id, userId)) {
            throw new ConflictError('La cuenta tiene transacciones, no se puede eliminar');
        }

        if (await hasTransfers(conn, id, userId)) {
            throw new ConflictError('La cuenta tiene transferencias, no se puede eliminar');
        }

        // Eliminamos la cuenta utilizando la misma conexión.
        await deleteAccountById(conn, id, userId);
    });
};
