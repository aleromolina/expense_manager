import type { Request, Response } from 'express';
import {
    createTransfer as createTransferService,
    getTransfersByUserId as getTransfersByUserIdService,
    updateTransfer as updateTransferService,
    deleteTransfer as deleteTransferService
} from '../services/transfer.service.js'
import { validateTransfer, isNumber, validateUpdateTransfer} from '../validators/transfer.validator.js';



export const createTransfer = async (req: Request, res: Response): Promise<void> => {
    const body: unknown = req.body;

    if(!validateTransfer(body)){
        res.status(400).json({
            status: 'error',
            message: 'Los datos de la transferencia son incorrectos'
        });
        return;
    };

    const userId = 1;
    const transfer = await createTransferService(userId, body);

    res.status(200).json({
        status: 'success',
        message: 'Transferencia Exitosa',
        data: transfer
    });
};

export const getTransfers = async (req: Request, res: Response): Promise<void> => {
    const userId = 1;
    const transfers = await getTransfersByUserIdService(userId);

    res.status(200).json({
        status: 'success',
        message: 'Transferencias obtenidas correctamente',
        data: transfers
    });
};

export const updateTransfer = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const body: unknown = req.body;

    if(!isNumber(id)){
        res.status(400).json({
            status: 'error',
            message: 'El id no tiene el formato esperado'
        });
        return;        
    };
    if(!validateUpdateTransfer(body)){
        res.status(400).json({
            status: 'error',
            message: 'Los datos de actualización son incorrectos'
        });
        return;        
    };

    const userId = 1;
    const updatedTransfer = await updateTransferService(id, userId, body);

    res.status(200).json({
        status: 'success',
        message: 'Transferencia actualizada correctamente',
        data: updatedTransfer
    });
};

export const deleteTransfer = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    if(!isNumber(id)){
        res.status(400).json({
            status: 'error',
            message: 'El id no tiene el formato esperado'
        });
        return;        
    };

    const userId = 1;
    await deleteTransferService(id, userId);
    res.status(200).json({
        status: 'success',
        message: 'Se elimino correctamente la transferencia',
        data: id
    });
};