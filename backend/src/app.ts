import express, { type Application, type Request, type Response } from 'express';
import { connection } from './config/database.js';
import accountRouter from './routes/account.routes.js';
import categoryRouter from './routes/category.routes.js';
import transferRouter from './routes/transfer.routes.js';
import transactionRouter from './routes/transaction.routes.js';
import { errorMiddleware } from './middleware/error.middleware.js';

const app: Application = express();
app.use(express.json());

app.get('/', (_req: Request, res: Response): void => {
    res.status(200).json({
        status: 'success',
        message: 'API del gestor de gastos funcionando',
    });
});

app.get('/health/db', async (_req: Request, res: Response): Promise<void> => {
    try {
        await connection.query('SELECT 1');

        res.status(200).json({
            status: 'success',
            message: 'Conexión con MySQL establecida correctamente',
        });
    } catch (error) {
        console.error('Error de conexión:', error);

        res.status(503).json({
            status: 'error',
            message: 'No fue posible conectar con MySQL',
        });
    }
});

//Creacion de Cuentas se Redirige a Routes
app.use('/accounts', accountRouter);
app.use('/categories', categoryRouter);
app.use('/transfers', transferRouter);
app.use('/transactions', transactionRouter);
// Middleware centralizado de errores (siempre al final)
app.use(errorMiddleware);


export default app;