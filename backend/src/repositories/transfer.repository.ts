import type { CreateTransfer, Transfer, UpdateTransfer } from "../types/transfer.js";
import { connection } from "../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { PoolConnection } from "mysql2/promise";
import type { Account } from "../types/account.js";



export const insertTransfer = async (conn: PoolConnection, userId: number, data: CreateTransfer): Promise<number> => {
    const [result] = await conn.execute<ResultSetHeader>(
        `INSERT INTO transfers 
        (user_id, source_account_id, destination_account_id, description, amount, transfer_date) 
        VALUES (?, ?, ?, ?, ?, ?)       
        `, [userId, data.source_account_id, data.destination_account_id, data.description.trim(), data.amount,  new Date(data.transfer_date)]
    );
    return result.insertId;
};


type TransferRow = Transfer & RowDataPacket;

export const findTransferById = async (conn: PoolConnection, id: number, userId: number): Promise<Transfer | null> => {
    const [rows] = await conn.execute<TransferRow[]>(
        'SELECT id, user_id, source_account_id, destination_account_id, description, amount, transfer_date, created_at, updated_at, deleted_at FROM transfers WHERE id = ? AND user_id = ? AND deleted_at IS NULL',
        [id, userId]
    );
    return rows[0] ?? null;
};


export const findTransfersByUserId = async (userId: number): Promise<Transfer[]> => {
    const [rows] = await connection.execute<TransferRow[]>(
        'SELECT id, user_id, source_account_id, destination_account_id, description, amount, transfer_date, created_at, updated_at, deleted_at FROM transfers WHERE  user_id = ? AND deleted_at IS NULL ORDER BY transfer_date DESC, id DESC',
        [userId]
    );
    return rows;
};

export const lockFindTransferById = async (conn: PoolConnection, id: number, userId: number): Promise<Transfer | null> => {
    const [rows] = await conn.execute<TransferRow[]>(
        'SELECT id, user_id, source_account_id, destination_account_id, description, amount, transfer_date, created_at, updated_at, deleted_at FROM transfers WHERE id = ? AND user_id = ? AND deleted_at IS NULL FOR UPDATE',
        [id, userId]
    );
    return rows[0] ?? null;
};

type AccountRow = Account & RowDataPacket;


export const lockAccountsForTransfer = async (conn: PoolConnection, fromAccountId: number, toAccountId: number, userId: number): Promise<Account[]> => {
    const [rows] = await conn.execute<AccountRow[]>(
        `SELECT id, user_id, name, type, initial_balance, created_at, updated_at 
        FROM accounts
        WHERE user_id = ?
        AND id IN (?, ?)
        ORDER BY id
        FOR UPDATE`,
        [userId, fromAccountId, toAccountId]
    );

    return rows;
};


export const lockAccountsByIds = async (conn: PoolConnection, accountIds: number[], userId: number): Promise<Account[]> => {
    const placeholders = accountIds.map(() => '?').join(', ');

    if (accountIds.length === 0) {
    return [];
    }

    const [rows] = await conn.execute<AccountRow[]>(
        `SELECT id, user_id, name, type, initial_balance, created_at, updated_at
         FROM accounts
         WHERE user_id = ? AND id IN (${placeholders})
         ORDER BY id
         FOR UPDATE`,
        [userId, ...accountIds]
    );

    return rows;
};


interface AccountBalanceRow extends RowDataPacket {
    balance: string;
}

export const availableBalance = async (conn: PoolConnection, accountId: number, userId: number, excludeTransferId?: number): Promise<string | null> => {
    const [rows] = await conn.execute<AccountBalanceRow[]>(
        `WITH account_summary AS (
    SELECT 
        ac.id,
        ac.name,
        ac.initial_balance,
        IFNULL((SELECT SUM(amount) FROM transactions WHERE account_id = ac.id AND user_id = ac.user_id AND type = 'expense' AND deleted_at IS NULL), 0) AS total_expenses,
        IFNULL((SELECT SUM(amount) FROM transactions WHERE account_id = ac.id AND user_id = ac.user_id AND type = 'income' AND deleted_at IS NULL), 0) AS total_income,
        IFNULL((SELECT SUM(amount) FROM transfers WHERE destination_account_id = ac.id AND user_id = ac.user_id  AND deleted_at IS NULL AND (? IS NULL OR id <> ?)), 0) AS total_received,
        IFNULL((SELECT SUM(amount) FROM transfers WHERE source_account_id = ac.id AND  user_id = ac.user_id  AND deleted_at IS NULL AND (? IS NULL OR id <> ?)), 0) AS total_sent
    FROM accounts ac
    WHERE ac.id = ? AND ac.user_id = ?
)
SELECT 
    (initial_balance + total_income - total_expenses + total_received - total_sent) AS balance
FROM account_summary`, [
        excludeTransferId ?? null,
        excludeTransferId ?? null,
        excludeTransferId ?? null,
        excludeTransferId ?? null,
        accountId,
        userId
    ]
    );

    if (!rows[0]) return null;

    return String(rows[0].balance);
};


export const softDeleteTransfer = async (conn: PoolConnection, id: number, userId: number): Promise<boolean> => {
    const [result] = await conn.execute<ResultSetHeader>(
        `UPDATE transfers SET deleted_at = NOW() WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
        [id, userId]
    );

    return result.affectedRows > 0;
}

export const updateTransferById = async (conn: PoolConnection, id: number, userId: number, data: UpdateTransfer): Promise<boolean> => {
    const fields: string[] = [];
    const values: (string | number | Date)[] = [];

    if (data.source_account_id !== undefined) {
        fields.push('source_account_id = ?');
        values.push(data.source_account_id);
    }
    if (data.destination_account_id !== undefined) {
        fields.push('destination_account_id = ?');
        values.push(data.destination_account_id);
    }
    if (data.description !== undefined) {
        fields.push('description = ?');
        values.push(data.description.trim());
    }
    if (data.amount !== undefined) {
        fields.push('amount = ?');
        values.push(data.amount);
    }
    if (data.transfer_date !== undefined) {
        fields.push('transfer_date = ?');
        values.push(new Date(data.transfer_date));
    }
    if (fields.length === 0) {
        return false;
    }

    values.push(id, userId);

    const [result] = await conn.execute<ResultSetHeader>(
        `UPDATE transfers SET ${fields.join(', ')} WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
        values
    );

    return result.affectedRows > 0;
};
