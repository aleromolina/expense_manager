import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { CreateTransaction, Transaction, TransactionFilters, TransactionType, UpdateTransaction } from "../types/transaction.js";
import { connection } from "../config/database.js";
import type { Account } from "../types/account.js";





export const insertTransaction = async (conn: PoolConnection, userId: number, data: CreateTransaction): Promise<number> => {
    const [result] = await conn.execute<ResultSetHeader>(
        `INSERT INTO transactions 
    (user_id, account_id, category_id, description, amount, type, transaction_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, data.account_id, data.category_id, data.description.trim(), data.amount, data.type, new Date(data.transaction_date)]
    );
    return result.insertId;
};

type TransactionRow = Transaction & RowDataPacket;

export const findTransactionById = async (conn: PoolConnection, id: number, userId: number): Promise<Transaction | null> => {
    const [rows] = await conn.execute<TransactionRow[]>(
        `SELECT
         id, user_id, account_id, category_id, description, amount, type, transaction_date, created_at, updated_at, deleted_at
         FROM transactions
         WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
        [id, userId]
    );

    return rows[0] ?? null;
}

export const findTransactionsByUserId = async (userId: number, filter?: TransactionFilters): Promise<Transaction[]> => {
    const fields: string[] = [];
    const values: (string | number | Date)[] = [];
    

    if (filter?.account_id !== undefined) {
        fields.push("account_id = ?");
        values.push(filter.account_id);
    }
    if (filter?.type !== undefined) {
        fields.push("type = ?");
        values.push(filter.type);
    }
    if (filter?.category_id !== undefined) {
        fields.push("category_id = ?");
        values.push(filter.category_id);
    }
    if (filter?.description !== undefined) {
        fields.push("description LIKE ?");
        values.push(`%${filter.description}%`);
    }
    if (filter?.startDate !== undefined) {
        fields.push("transaction_date >= ?");
        values.push(filter.startDate);
    }

    if (filter?.endDate !== undefined) {
        fields.push("transaction_date <= ?");
        values.push(filter.endDate);
    }
    if (filter?.minAmount !== undefined) {
        fields.push("amount >= ?");
        values.push(filter.minAmount);
    }
    if (filter?.maxAmount !== undefined) {
        fields.push("amount <= ?");
        values.push(filter.maxAmount);
    }

    values.push(userId);

    const extraFilter: string = fields.length > 0 ? `${fields.join(' AND ')} AND` : '';

    const [rows] = await connection.execute<TransactionRow[]>(
        `SELECT
         id, user_id, account_id, category_id, description, amount, type, transaction_date, created_at, updated_at, deleted_at
         FROM transactions
         WHERE ${extraFilter} user_id = ? AND deleted_at IS NULL  ORDER BY transaction_date DESC, id DESC`,
        values,
    );

    return rows;
};


interface ExistsCategoryRow extends RowDataPacket {
    has_row: number
}
export const isValidTransactionCategory = async (conn: PoolConnection, idUser: number, tsType: TransactionType, tsCategoryId: number): Promise<boolean> => {
    const [rows] = await conn.execute<ExistsCategoryRow[]>(
        'SELECT EXISTS (SELECT 1 FROM categories WHERE id = ? AND type = ? AND user_id = ? AND parent_id is NOT NULL) AS has_row',
        [tsCategoryId, tsType, idUser]
    );

    return rows[0]?.has_row === 1;
};



export const lockFindTransactionById = async (conn: PoolConnection, id: number, userId: number): Promise<Transaction | null> => {
    const [rows] = await conn.execute<TransactionRow[]>(
        `SELECT
         id, user_id, account_id, category_id, description, amount, type, transaction_date, created_at, updated_at, deleted_at
         FROM transactions
         WHERE id = ? AND user_id = ? AND deleted_at IS NULL FOR UPDATE`,
        [id, userId]
    );

    return rows[0] ?? null;
};


type AccountRow = Account & RowDataPacket;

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

export const availableBalance = async (conn: PoolConnection, accountId: number, userId: number, excludeTransactionId?: number): Promise<string | null> => {
    const [rows] = await conn.execute<AccountBalanceRow[]>(
        `WITH account_summary AS (
    SELECT 
        ac.id,
        ac.name,
        ac.initial_balance,
        IFNULL((SELECT SUM(amount) FROM transactions WHERE account_id = ac.id AND user_id = ac.user_id AND type = 'expense' AND deleted_at IS NULL AND (? IS NULL OR id <> ?)), 0) AS total_expenses,
        IFNULL((SELECT SUM(amount) FROM transactions WHERE account_id = ac.id AND user_id = ac.user_id AND type = 'income' AND deleted_at IS NULL AND (? IS NULL OR id <> ?)), 0) AS total_income,
        IFNULL((SELECT SUM(amount) FROM transfers WHERE destination_account_id = ac.id AND user_id = ac.user_id  AND deleted_at IS NULL), 0) AS total_received,
        IFNULL((SELECT SUM(amount) FROM transfers WHERE source_account_id = ac.id AND  user_id = ac.user_id  AND deleted_at IS NULL), 0) AS total_sent
    FROM accounts ac
    WHERE ac.id = ? AND ac.user_id = ?
)
SELECT 
    (initial_balance + total_income - total_expenses + total_received - total_sent) AS balance
FROM account_summary`, [
        excludeTransactionId ?? null,
        excludeTransactionId ?? null,
        excludeTransactionId ?? null,
        excludeTransactionId ?? null,
        accountId,
        userId
    ]
    );

    if (!rows[0]) return null;

    return rows[0].balance;
};


export const softDeleteTransaction = async (conn: PoolConnection, id: number, userId: number): Promise<boolean> => {
    const [result] = await conn.execute<ResultSetHeader>(
        `UPDATE transactions SET deleted_at = NOW() WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
        [id, userId]
    );

    return result.affectedRows > 0;
};


export const updateTransactionById = async (conn: PoolConnection, id: number, userId: number, data: UpdateTransaction): Promise<boolean> => {
    const fields: string[] = [];
    const values: (string | number | Date)[] = [];

    if (data.account_id !== undefined) {
        fields.push('account_id = ?');
        values.push(data.account_id);
    }
    if (data.category_id !== undefined) {
        fields.push('category_id = ?');
        values.push(data.category_id);
    }
    if (data.description !== undefined) {
        fields.push('description = ?');
        values.push(data.description.trim());
    }
    if (data.amount !== undefined) {
        fields.push('amount = ?');
        values.push(data.amount);
    }
    if (data.type !== undefined) {
        fields.push('type = ?');
        values.push(data.type);
    }
    if (data.transaction_date !== undefined) {
        fields.push('transaction_date = ?');
        values.push(new Date(data.transaction_date));
    }

    if (values.length === 0) {
        return false;
    }

    values.push(id, userId);

    const [result] = await conn.execute<ResultSetHeader>(
        `UPDATE transactions SET  ${fields.join(', ')} WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
        values
    );

    return result.affectedRows > 0;
};

