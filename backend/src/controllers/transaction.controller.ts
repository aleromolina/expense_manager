import type { Request, Response } from "express";
import {
    createTransaction as createTransactionService,
    getTransactionsByUserId as getTransactionsByUserIdService,
    updateTransaction as updateTransactionService,
    deleteTransaction as deleteTransactionService
} from "../services/transaction.service.js";
import { isNumber, validateTransaction, validateUpdateTransaction } from "../validators/transaction.validator.js";



export const createTransaction = async (req: Request, res: Response): Promise<void> => {
    const body: unknown = req.body;

    if (!validateTransaction(body)) {
        res.status(400).json({
            status: 'error',
            message: 'Los datos de la transaccion son incorrectos'
        });
        return;
    };

    const userId = 1;
    const transaction = await createTransactionService(userId, body);

    res.status(200).json({
        status: 'success',
        message: 'Transaccion Exitosa',
        data: transaction
    });
};


export const getTransactions = async (_req: Request, res: Response): Promise<void> => {
    const userId = 1;
    const transactions = await getTransactionsByUserIdService(userId);

    res.status(200).json({
        status: 'success',
        message: 'Transacciones obtenidas correctamente',
        data: transactions
    });
};


export const updateTransaction = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const body: unknown = req.body;

    if (!isNumber(id)) {
        res.status(400).json({
            status: 'error',
            message: 'El id no tiene el formato esperado'
        });
        return;
    };
    if (!validateUpdateTransaction(body)) {
        res.status(400).json({
            status: 'error',
            message: 'Los datos de actualizacion son incorrectos'
        });
        return;
    };

    const userId = 1;
    const updateTransaction = await updateTransactionService(id, userId, body);

    res.status(200).json({
        status: 'success',
        message: 'Transaccion actualizada correctamente',
        data: updateTransaction
    });
}


export const deleteTransaction = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    if (!isNumber(id)) {
        res.status(400).json({
            status: 'error',
            message: 'El id no tiene el formato esperado'
        });
        return;
    };

    const userId = 1;
    await deleteTransactionService(id, userId);
    res.status(200).json({
        status: 'success',
        message: 'Se elimino correctamente la transaccion',
        data: id
    });

};