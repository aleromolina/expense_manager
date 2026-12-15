import { NotFoundError, ConflictError } from "../errors/app.error.js";
import type { ErrorRequestHandler } from "express";

export const errorMiddleware: ErrorRequestHandler = (err: unknown, _req, res, _next): void => {

    if (err instanceof NotFoundError) {
        res.status(404).json({ status: 'error', message: err.message });
        return;
    }

    if (err instanceof ConflictError) {
        res.status(409).json({ status: 'error', message: err.message });
        return;
    }

    console.error('Error interno del servidor:', err);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
};
