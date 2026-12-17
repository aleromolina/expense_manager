import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { connection } from "../config/database.js";
import type { Category, CreateCategory, CreateSubCategory, UpdateCategory, UpdateSubCategory } from "../types/category.js";
import type { PoolConnection } from "mysql2/promise";


export const insertCategory = async (userId: number, data: CreateCategory): Promise<number> => {
    const [result] = await connection.execute<ResultSetHeader>(
        'INSERT INTO categories (user_id, name, type) VALUES (?, ?, ?)',
        [userId, data.name, data.type]
    );
    return result.insertId;
};

export const insertSubCategory = async (userId: number, data: CreateSubCategory): Promise<number | null> => {
    const [result] = await connection.execute<ResultSetHeader>(
        'INSERT INTO categories (user_id, parent_id, name, type) SELECT user_id, id, ?, type FROM categories WHERE id= ? AND user_id= ? AND parent_id IS NULL',
        [data.name, data.parent_id, userId]
    );
    return result.affectedRows > 0 ? result.insertId: null;
}


type CategoryRow = Category & RowDataPacket;

export const findCategoryById = async (id: number, userId: number): Promise<Category | null> => {
    const [rows] = await connection.execute<CategoryRow[]>(
        'SELECT id, user_id, parent_id, name, type, created_at, updated_at FROM categories WHERE id = ? AND user_id = ?',
        [id, userId]
    );

    return rows[0] ?? null;
};


//Validacion para bloquear una fila durante la operacion
export const lockCategoryById = async (conn: PoolConnection, id: number, userId: number): Promise<Category | null> => {
    const [rows] = await conn.execute<CategoryRow[]>(
        `SELECT id, user_id, parent_id, name, type, created_at, updated_at 
        FROM categories 
        WHERE id = ? AND user_id = ? 
        FOR UPDATE `,
        [id, userId]
    );
    return rows[0] ?? null;
}

interface HasTransactionRow extends RowDataPacket {
    has_transactions: number;
}
//Validacion de Transaccion
export const hasTransactionsWithConnection = async (conn: PoolConnection, categoryId: number, userId: number): Promise<boolean> => {
    const [rows] = await conn.execute<HasTransactionRow[]>(
        'SELECT EXISTS (SELECT 1 FROM transactions WHERE category_id = ? AND user_id = ?) AS  has_transactions',
        [categoryId, userId]
    );

    return rows[0]?.has_transactions === 1;
};




export const findCategoryByUserId = async (userId: number): Promise<Category[]> => {
    const [rows] = await connection.execute<CategoryRow[]>(
        'SELECT id, user_id, parent_id, name, type, created_at, updated_at FROM categories  WHERE  user_id = ? ORDER BY id',
        [userId]
    );

    return rows;
};


export const updateCategoryById = async (id: number, userId: number, data: UpdateCategory): Promise<boolean> => {
    const fields: string[] = [];
    const values: (string | number)[] = [];

    if (data.name !== undefined) {
        fields.push('name = ?');
        values.push(data.name);
    }
    if (data.type !== undefined) {
        fields.push('type = ?');
        values.push(data.type);
    }
    if (fields.length === 0) {
        return false;
    }

    values.push(id, userId);

    const [result] = await connection.execute<ResultSetHeader>(
        `UPDATE categories SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
        values
    );

    return result.affectedRows > 0;
};



export const updateSubCategoryById = async (id: number, userId: number, data: UpdateSubCategory): Promise<boolean> => {
    const fields: string[] = [];
    const setValues: string[] = [];
    const joinValues: number[] = [];
    let join = '';

    if (data.name !== undefined) {
        fields.push('c.name = ?');
        setValues.push(data.name);
    }

    if(data.parent_id !== undefined){
        join = 'JOIN categories p ON p.id = ? AND p.user_id = c.user_id AND p.parent_id IS NULL';
        joinValues.push(data.parent_id);
        fields.push('c.parent_id = p.id', 'c.type = p.type');
    }
    
    if(fields.length === 0){
        return false;
    }

    const [result] = await connection.execute<ResultSetHeader>(
        `UPDATE categories c
         ${join}
         SET ${fields.join(', ')}
         WHERE c.id = ? AND c.user_id = ? AND c.parent_id IS NOT NULL`,
        [...joinValues, ...setValues, id, userId]
    );

    return result.affectedRows > 0;
};


export const deleteCategoryById = async (conn: PoolConnection, id: number, userId: number): Promise<boolean> => {

    const [result] = await conn.execute<ResultSetHeader>(
        'DELETE FROM categories WHERE id = ? AND user_id = ?',
        [id, userId]
    );
    return result.affectedRows > 0;
};



