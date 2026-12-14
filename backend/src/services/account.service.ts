import { findAccountById, findAccountsByUserId, hasTransactions, insertAccount, updateAccountById } from "../repositories/account.repository.js";
import type { CreateAccount, Account, UpdateAccount } from "../types/account.js";




export const createAccount = async (userId: number, data: CreateAccount): Promise<Account> => {
    const id = await insertAccount(userId, data);
    const account = await findAccountById(id, userId);

    if (!account) {
        throw new Error('No se pudo recuperar la cuenta recién creada');
    }

    return account;
};

//Filtrar cuentas por Usuario
export const getAccounts = async (userId: number): Promise<Account[]> => {
    return findAccountsByUserId(userId);
};

//filtrar una cuenta
export const getAccount = async (id: number, userId: number): Promise<Account | null> => {
    return findAccountById(id, userId);
}

//Actualizar cuenta
export const updateAccount = async (id: number, userId: number, data: UpdateAccount): Promise<Account> => {
    const account = await findAccountById(id, userId);
    if (!account) {
        throw new Error('La cuenta no existe');
    }

    const balanceChanged =
        data.initial_balance !== undefined &&
        data.initial_balance !== account.initial_balance;

    if (balanceChanged && (await hasTransactions(id, userId))) {
        throw new Error('La cuenta tiene transacciones, no se puede modificar el saldo inicial');
    }

    await updateAccountById(id, userId, data);

    const updated = await findAccountById(id, userId);  
    if (!updated) {
        throw new Error('La cuenta no existe');
    }

    return updated;
};