import 'dotenv/config'; // Carga automáticamente las variables de tu archivo .env hacia process.env
import mysql from 'mysql2/promise'; // Importa mysql2 con soporte para async/await (promesas)

export const connection = mysql.createPool({ // Crea y exporta un pool de conexiones reutilizables a MySQL
    host: process.env.DB_HOST ?? 'localhost', // Dirección del servidor de BD
    user: process.env.DB_USER ?? 'root', // Usuario de MySQL
    password: process.env.DB_PASSWORD ?? '', // Contraseña de MySQL
    database: process.env.DB_NAME ?? 'expense_manager', // Nombre de la BD

    waitForConnections: true, // Espera si todas las conexiones están ocupadas
    connectionLimit: 10, // Máximo de conexiones simultáneas
    queueLimit: 0, // 0 significa sin límite de peticiones en espera
    timezone: 'Z'
});

