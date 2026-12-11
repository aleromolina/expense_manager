import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, (): void => {
    console.log(`Servidor iniciado en el puerto ${PORT}`);
});

const shutdown = (signal: string): void => {
    console.log(`${signal} recibido. Cerrando servidor...`);

    server.close((): void => {
        console.log('Servidor cerrado correctamente');
        process.exit(0);
    });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));