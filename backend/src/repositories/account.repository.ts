import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { Account, CreateAccount, UpdateAccount } from "../types/account.js";
import { connection } from "../config/database.js";
import type { PoolConnection } from "mysql2/promise";


export const insertAccount  = async (userId: number, data: CreateAccount): Promise<number> => {
    const [result] = await connection.execute<ResultSetHeader>(
        'INSERT INTO accounts (user_id, name, type, initial_balance) VALUES (?, ?, ?, ?)',
        [userId, data.name, data.type, data.initial_balance]
    );
    return result.insertId;
};


type AccountRow = Account & RowDataPacket;
type AccountSummaryRow = AccountRow & {
    current_balance: string;
};


//Consultar una cuenta en especifico por id
export const findAccountById = async (id: number, userId: number): Promise<Account | null> => {
    const [rows] = await connection.execute<AccountRow[]>(
        'SELECT id, user_id, name, type, initial_balance, created_at, updated_at FROM accounts WHERE id = ? AND user_id = ?',
        [id,userId]
    );
    return rows[0] ?? null;
};

// Consultar una cuenta utilizando la conexión de una transacción.
export const findAccountByIdWithConnection = async (conn: PoolConnection, id: number, userId: number): Promise<Account | null> => {
    const [rows] = await conn.execute<AccountRow[]>(
        'SELECT id, user_id, name, type, initial_balance, created_at, updated_at FROM accounts WHERE id = ? AND user_id = ?',
        [id, userId]
    );

    return rows[0] ?? null;
};

// Buscar una cuenta y bloquear su fila durante la transacción.
export const lockAccountById = async (conn: PoolConnection, id: number, userId: number): Promise<Account | null> => {
    const [rows] = await conn.execute<AccountRow[]>(
        `SELECT id, user_id, name, type, initial_balance, created_at, updated_at
         FROM accounts
         WHERE id = ? AND user_id = ?
         FOR UPDATE`,
        [id, userId]
    );

    return rows[0] ?? null;
};


//Consultar cuentas de un usuario en especifico
export const findAccountsByUserId = async (userId: number): Promise<AccountSummaryRow[]> => {
    const [rows] = await connection.execute<AccountSummaryRow[]>(
        `WITH params AS (
            SELECT ? AS uid
        ),
        account_summary AS (
            SELECT
                ac.id,
                ac.user_id,
                ac.name,
                ac.type,
                ac.initial_balance,
                ac.created_at,
                ac.updated_at,
                IFNULL(t.total_income, 0) AS total_income,
                IFNULL(t.total_expenses, 0) AS total_expenses,
                IFNULL(tr_in.total_received, 0) AS total_received,
                IFNULL(tr_out.total_sent, 0) AS total_sent
            FROM accounts ac
            CROSS JOIN params p
            LEFT JOIN (
                SELECT
                    account_id,
                    SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS total_income,
                    SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expenses
                FROM transactions
                WHERE user_id = (SELECT uid FROM params) AND deleted_at IS NULL
                GROUP BY account_id
            ) t ON t.account_id = ac.id
            LEFT JOIN (
                SELECT
                    destination_account_id,
                    SUM(amount) AS total_received
                FROM transfers
                WHERE user_id = (SELECT uid FROM params) AND deleted_at IS NULL
                GROUP BY destination_account_id
            ) tr_in ON tr_in.destination_account_id = ac.id
            LEFT JOIN (
                SELECT
                    source_account_id,
                    SUM(amount) AS total_sent
                FROM transfers
                WHERE user_id = (SELECT uid FROM params) AND deleted_at IS NULL
                GROUP BY source_account_id
            ) tr_out ON tr_out.source_account_id = ac.id
            WHERE ac.user_id = p.uid
        )
        SELECT
            id,
            user_id,
            name,
            type,
            initial_balance,
            (initial_balance + total_income - total_expenses + total_received - total_sent) AS current_balance,
            created_at,
            updated_at
        FROM account_summary
        ORDER BY id`,
        [userId]
    );

    return rows;
};



interface ExistsRow extends RowDataPacket {
    has_row: number;
}

//Validacion de transacciones
export const hasTransactionsWithConnection = async (conn: PoolConnection, accountId: number, userId: number): Promise<boolean> => {
    const [rows] = await conn.execute<ExistsRow[]>(
        'SELECT EXISTS (SELECT 1 FROM transactions WHERE account_id = ? AND user_id = ?) AS  has_row',
        [accountId, userId]
    );

    return rows[0]?.has_row === 1;
};


export const updateAccountById = async(conn: PoolConnection, id: number, userId: number, data: UpdateAccount): Promise<boolean> => {
    const fields: string[] = [];
    const values: (string | number)[] = [];

    if(data.name !== undefined){
        fields.push('name = ?');
        values.push(data.name);
    }
    if(data.type !== undefined){
        fields.push('type = ?');
        values.push(data.type);
    }
    if(data.initial_balance !== undefined){
        fields.push('initial_balance = ?');
        values.push(data.initial_balance);
    }
    if(fields.length === 0){
        return false;
    }

    values.push(id, userId);

    const [result] = await conn.execute<ResultSetHeader>(
        `UPDATE accounts SET ${fields.join(', ')} WHERE id = ? AND user_id = ? `,
        values
    );

    return result.affectedRows > 0;
};


export const deleteAccountById = async(conn: PoolConnection,id: number, userId: number): Promise<boolean> => {
    const [result] = await conn.execute<ResultSetHeader>(
        'DELETE FROM accounts WHERE id = ? AND user_id = ?',
        [id, userId]
    );

    return result.affectedRows > 0;
};



export const hasTransfers =  async(conn: PoolConnection,accountId: number, userId: number): Promise<boolean> => {
    const [rows] = await conn.execute<ExistsRow[]>(
        'SELECT EXISTS (SELECT 1 FROM transfers WHERE (source_account_id = ? OR destination_account_id = ?) AND user_id = ?) AS  has_row;',
        [accountId, accountId, userId]
    );

    return rows[0]?.has_row === 1;
}