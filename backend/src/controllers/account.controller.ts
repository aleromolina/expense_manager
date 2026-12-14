import type { Request, Response } from "express";
import { isNumber, validateAccount, validateUpdateAccount } from "../validators/account.validator.js";
import { createAccount as createAccountService, getAccounts as getAccountsService, getAccount as getAccountService, updateAccount as updateAccountService } from "../services/account.service.js";



export const createAccount = async (req: Request, res: Response): Promise<void> => {
    try {
        const body: unknown = req.body;

        if (!validateAccount(body)) {
            res.status(400).json({ status: 'error', message: 'Los datos de la cuenta son incorrectos' });
            return;
        }

        const userId: number = 1; // TODO: desde el token
        const account = await createAccountService(userId, body)

        res.status(201).json({ status: 'success', message: 'Cuenta creada correctamente', data: account });
    } catch (error) {
        console.error('Error al crear la cuenta:', error);
        res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
    }
};

//Filtrar Cuentas por Usuario
export const getAccounts = async (_req: Request, res: Response): Promise<void> => {
    try {
        // TODO: obtener el userId desde el token de autenticación
        const userId: number = 1;

        const accounts = await getAccountsService(userId);

        res.status(200).json({
            status: 'success',
            message: 'Cuentas obtenidas correctamente',
            data: accounts
        });
    } catch (error) {
        console.error('Error al obtener las cuentas:', error);
        res.status(500).json({
            status: 'error',
            message: 'Error interno del servidor'
        });
    }
};

//Filtrar Una cuenta por Id y Usuario
export const getAccount = async(req: Request, res: Response): Promise<void> => {
    try {
        
        const id: number = Number(req.params.id);

        if(!isNumber(id) || id === 0){
            res.status(400).json({ status: 'error', message: 'El Id no tiene el formato esperado' });
            return; 
        };


        const userId: number = 1;
        const account = await getAccountService(id, userId);
        if (!account) {
                res.status(404).json({ status: 'error', message: 'Cuenta no encontrada' });
                return;
        };
        
        res.status(200).json({
            status: 'success',
            message: 'Cuenta obtenida correctamente',
            data: account
        });


    } catch (error) {
        console.error('Error al consultar la cuenta:', error);
        res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
        
    }
};

export const updateAccount = async(req: Request, res: Response): Promise<void> => {
    try {
        const body: unknown =  req.body;
        const id: number = Number(req.params.id);
        
        if(!isNumber(id) || id === 0){
            res.status(400).json({ status: 'error', message: 'El Id no tiene el formato esperado' });
            return; 
        };
        if(!validateUpdateAccount(body)){
            res.status(400).json({ status: 'error', message: 'Los datos Son incorrectos' });
            return;
        };


        const userId: number = 1;
        const account  = await updateAccountService(id, userId, body);
        res.status(200).json({ status: 'success', message: 'Se Actualizo correctamente los Datos', data: account });

    } catch (error) {
        console.error('Error al actualizar la cuenta:', error);
        res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
        
    }
};