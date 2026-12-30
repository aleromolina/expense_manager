import type { PoolConnection } from "mysql2/promise";
import { connection } from "./database.js";

// T es un tipo genérico: representa el tipo de dato que devolverá el callback.
// Puede ser Account, number, void, etc.
// Así no tenemos que crear una función diferente para cada tipo de resultado.
export const withTransaction = async <T>(
    // Recibimos una función (callback) que:
    // 1. Recibe una conexión individual de MySQL.
    // 2. Devuelve una promesa con un resultado de tipo T.
    callback: (conn: PoolConnection) => Promise<T>
): Promise<T> => {

    // Solicitamos una conexión individual al pool.
    const conn = await connection.getConnection();

    try {
        // Utilizar READ COMMITTED para que cada consulta de lectura
        // vea los cambios confirmados por otras transacciones.
        await conn.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');


        // Iniciamos la transacción en esta conexión.
        await conn.beginTransaction();

        // Ejecutamos el callback y le entregamos la conexión.
        // Guardamos el resultado para devolverlo cuando termine la transacción.
        const result = await callback(conn);

        // Si todas las operaciones funcionan, confirmamos los cambios.
        await conn.commit();

        // Devolvemos el resultado conservando su tipo T.
        return result;

    } catch (error) {
        try {
            // Si alguna operación falla, revertimos todos los cambios.
            await conn.rollback();

        } catch (rollbackError) {
            // Si también falla el rollback, registramos ese error
            // sin ocultar el error original.
            console.error('Error al revertir la transacción:', rollbackError);
        }

        // Propagamos el error original para que lo gestione
        // nuestro middleware centralizado.
        throw error;

    } finally {
        // Devolvemos la conexión al pool, haya funcionado o fallado.
        conn.release();
    }
};
