import type { Request, Response } from "express";
import {
    createTransaction as createTransactionService,
    getTransactionsByUserId as getTransactionsByUserIdService,
    updateTransaction as updateTransactionService,
    deleteTransaction as deleteTransactionService
} from "../services/transaction.service.js";
import { isNumber, validateTransaction, validateUpdateTransaction } from "../validators/transaction.validator.js";
import type { TransactionFilters, TransactionType } from "../types/transaction.js";
import { ConflictError } from "../errors/app.error.js";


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


export const getTransactions = async (req: Request, res: Response): Promise<void> => {
    const userId = 1;
    const query = req.query;
    const filters: TransactionFilters = {};
    if (query.type !== undefined) {
        if (typeof query.type !== 'string') {
            throw new ConflictError('El tipo de transacción no es válido');
        }
        if (query.type !== 'expense' && query.type !== 'income') {
            throw new ConflictError('El tipo debe ser expense o income');
        }

        filters.type = query.type;
    }

    if (query.account_id !== undefined) {
        if (
            typeof query.account_id !== 'string' ||
            !/^[1-9]\d*$/.test(query.account_id)
        ) {
            throw new ConflictError('El ID de la cuenta debe ser un entero positivo');
        }

        filters.account_id = Number(query.account_id);
    }

    if (query.category_id !== undefined) {
        if (
            typeof query.category_id !== 'string' ||
            !/^[1-9]\d*$/.test(query.category_id)
        ) {
            throw new ConflictError('El ID de la categoría debe ser un entero positivo');
        }

        filters.category_id = Number(query.category_id);
    }

    if (query.description !== undefined) {
        if (typeof query.description !== 'string') {
            throw new ConflictError('La descripción no es válida');
        }

        filters.description = query.description.trim();
    }

    if (query.startDate !== undefined) {
        if (typeof query.startDate !== 'string') {
            throw new ConflictError('La fecha inicial no es válida');
        }

        filters.startDate = query.startDate;
    }

    if (query.endDate !== undefined) {
        if (typeof query.endDate !== 'string') {
            throw new ConflictError('La fecha final no es válida');
        }

        filters.endDate = query.endDate;
    }

    if (query.minAmount !== undefined) {
        if (typeof query.minAmount !== 'string') {
            throw new ConflictError('El importe mínimo no es válido');
        }

        filters.minAmount = query.minAmount;
    }

    if (query.maxAmount !== undefined) {
        if (typeof query.maxAmount !== 'string') {
            throw new ConflictError('El importe máximo no es válido');
        }

        filters.maxAmount = query.maxAmount;
    }
    const transactions = await getTransactionsByUserIdService(userId, filters);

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