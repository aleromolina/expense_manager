import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { Account, CreateAccount } from "../types/account.js";
import { connection } from "../config/database.js";


export const insertAccount  = async (userId: number, data: CreateAccount): Promise<number> => {
    const [result] = await connection.execute<ResultSetHeader>(
        'INSERT INTO accounts (user_id, name, type, initial_balance) VALUES (?, ?, ?, ?)',
        [userId, data.name, data.type, data.initial_balance]
    );
    return result.insertId;
};


type AccountRow = Account & RowDataPacket;

export const findAccountById = async (id: number, userId: number): Promise<Account | null> => {
    const [rows] = await connection.execute<AccountRow[]>(
        'SELECT id, user_id, name, type, initial_balance, created_at, updated_at FROM accounts WHERE id = ? AND user_id = ?',
        [id,userId]
    );
    return rows[0] ?? null;
}