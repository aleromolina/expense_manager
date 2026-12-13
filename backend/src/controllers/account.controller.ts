import type { Request, Response } from "express";
import { validateAccount } from "../validators/account.validator.js";
import { createAccount as createAccountService } from "../services/account.service.js";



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