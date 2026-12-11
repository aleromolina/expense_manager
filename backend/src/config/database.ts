import 'dotenv/config'; // Carga automáticamente las variables de tu archivo .env hacia process.env
import mysql from 'mysql2/promise'; // Importa mysql2 con soporte para async/await (promesas)

export const connection = mysql.createPool({ // Crea y exporta un "pool" (grupo reutilizable) de conexiones a MySQL
    host: process.env.DB_HOST ?? 'localhost', // Dirección del servidor de BD; si no existe en .env, usa 'localhost'
    user: process.env.DB_USER ?? 'root', // Usuario de MySQL; si no existe en .env, usa 'root'
    password: process.env.DB_PASSWORD ?? '', // Contraseña de MySQL; si no existe en .env, usa texto vacío ''
    database: process.env.DB_NAME ?? 'expense_manager', // Nombre de la base de datos a conectar; si no existe, usa ''

    waitForConnections: true, // Si todas las conexiones están ocupadas, pone las nuevas peticiones en fila en vez de dar error
    connectionLimit: 10, // Máximo de 10 conexiones abiertas al mismo tiempo hacia MySQL
    queueLimit: 0 // Límite de peticiones en espera en la fila (0 significa sin límite)
});
