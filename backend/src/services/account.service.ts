import { findAccountById, insertAccount } from "../repositories/account.repository.js";
import type { CreateAccount, Account } from "../types/account.js";




export const createAccount = async (userId: number, data: CreateAccount): Promise<Account> => {
    const id = await insertAccount(userId, data);
    const account = await findAccountById(id, userId);

    if (!account) {
        throw new Error('No se pudo recuperar la cuenta recién creada');
    }

    return account;
};