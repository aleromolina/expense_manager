import type { Request, Response } from 'express';
import { isNumber, validateAccount, validateUpdateAccount } from '../validators/account.validator.js';
import {
    createAccount as createAccountService,
    getAccounts as getAccountsService,
    getAccount as getAccountService,
    updateAccount as updateAccountService,
    deleteAccount as deleteAccountService
} from '../services/account.service.js';

export const createAccount = async (req: Request, res: Response): Promise<void> => {
    const body: unknown = req.body;

    if (!validateAccount(body)) {
        res.status(400).json({ status: 'error', message: 'Los datos de la cuenta son incorrectos' });
        return;
    }

    const userId = 1; // TODO: desde el token
    const account = await createAccountService(userId, body);

    res.status(201).json({ status: 'success', message: 'Cuenta creada correctamente', data: account });
};



// Listar cuentas del usuario
export const getAccounts = async (_req: Request, res: Response): Promise<void> => {
    const userId = 1; // TODO: desde el token
    const accounts = await getAccountsService(userId);

    res.status(200).json({ status: 'success', message: 'Cuentas obtenidas correctamente', data: accounts });
};



// Obtener una cuenta por id y usuario
export const getAccount = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);

    if (!isNumber(id) || id === 0) {
        res.status(400).json({ status: 'error', message: 'El Id no tiene el formato esperado' });
        return;
    }

    const userId = 1; // TODO: desde el token
    const account = await getAccountService(id, userId); 

    res.status(200).json({ status: 'success', message: 'Cuenta obtenida correctamente', data: account });
};


// Actualizar una cuenta
export const updateAccount = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const body: unknown = req.body;

    if (!isNumber(id) || id === 0) {
        res.status(400).json({ status: 'error', message: 'El Id no tiene el formato esperado' });
        return;
    }

    if (!validateUpdateAccount(body)) {
        res.status(400).json({ status: 'error', message: 'Los datos son incorrectos' });
        return;
    }

    const userId = 1; // TODO: desde el token
    const account = await updateAccountService(id, userId, body);

    res.status(200).json({ status: 'success', message: 'Cuenta actualizada correctamente', data: account });
};


//Eliminar una cuenta
export const deleteAccount = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);

    if (!isNumber(id) || id === 0) {
        res.status(400).json({ status: 'error', message: 'El Id no tiene el formato esperado' });
        return;
    }

    const userId = 1; // TODO: desde el token
    await deleteAccountService(id, userId);
    res.status(200).json({ status: 'success', message: 'Se elimino correctamente la cuenta', data: id});
};
