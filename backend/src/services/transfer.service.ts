import type { CreateTransfer, Transfer, UpdateTransfer } from "../types/transfer.js";
import { withTransaction } from "../config/transaction.js";
import { availableBalance, findTransferById, findTransfersByUserId, insertTransfer, lockAccountsByIds, lockAccountsForTransfer, lockFindTransferById, softDeleteTransfer, updateTransferById } from "../repositories/transfer.repository.js";
import { ConflictError, NotFoundError } from "../errors/app.error.js";
import { isLessThanOrEqual } from "../utils/money.js";



export const createTransfer = async (userId: number, data: CreateTransfer): Promise<Transfer> => {
    return withTransaction(async (conn) => {

        if (data.destination_account_id === data.source_account_id) {
            throw new ConflictError('La cuenta de Origen debe ser diferente a la cuenta de destino');
        }

        const accounts = await lockAccountsForTransfer(conn, data.source_account_id, data.destination_account_id, userId);
        if (accounts.length !== 2) {
            throw new NotFoundError('Una o ambas cuentas no existen');
        }

        const balance = await availableBalance(conn, data.source_account_id, userId);
        if (balance === null || !isLessThanOrEqual(data.amount, balance)) {
            throw new ConflictError('No tiene suficiente saldo para completar la operacion');
        };

        const id = await insertTransfer(conn, userId, data);
        const transfer = await findTransferById(conn, id, userId);
        if (!transfer) {
            throw new NotFoundError('No se pudo recuperar la transferencia recien creada');
        };

        return transfer;
    });
};



export const getTransfersByUserId = async (userId: number): Promise<Transfer[]> => {
    return findTransfersByUserId(userId);
}


export const updateTransfer = async (id: number, userId: number, data: UpdateTransfer): Promise<Transfer> => {
    return withTransaction(async (conn) => {

        const transfer = await lockFindTransferById(conn, id, userId);

        if (!transfer) {
            throw new NotFoundError('La transferencia no existe');
        }

        const finalSourceId = data.source_account_id ?? transfer.source_account_id;
        const finalDestId = data.destination_account_id ?? transfer.destination_account_id;
        const finalAmount = data.amount ?? transfer.amount;

        if (finalSourceId === finalDestId) {
            throw new ConflictError('La cuenta de origen debe ser diferente a la cuenta de destino');
        }

        // Bloquear las cuentas anteriores y las nuevas, sin repetir IDs.
        const accountIds = [...new Set([
            transfer.source_account_id,
            transfer.destination_account_id,
            finalSourceId,
            finalDestId
        ])].sort((a, b) => a - b);

        const accounts = await lockAccountsByIds(conn, accountIds, userId);

        if (accounts.length !== accountIds.length) {
            throw new NotFoundError('Una o ambas cuentas no existen');
        }

        // Consultar el saldo excluyendo la transferencia que estamos editando.
        const balance = await availableBalance(
            conn,
            finalSourceId,
            userId,
            id
        );

        if (balance === null || !isLessThanOrEqual(finalAmount, balance)) {
            throw new ConflictError('No tiene suficiente saldo para completar la operación');
        }

        await updateTransferById(conn, id, userId, data);

        const transferUpdated = await findTransferById(conn, id, userId);

        if (!transferUpdated) {
            throw new NotFoundError('No se pudo recuperar la transferencia actualizada');
        }

        return transferUpdated;
    });
};


export const deleteTransfer = async (id: number, userId: number): Promise<void> => {
    await withTransaction(async (conn) => {
        const transfer = await lockFindTransferById(conn, id, userId);
        if (!transfer) {
            throw new NotFoundError('La transferencia no existe');
        }
        const accounts = await lockAccountsForTransfer(conn, transfer.source_account_id, transfer.destination_account_id, userId)

        if (accounts.length !== 2) {
            throw new NotFoundError('Las cuentas no existen');
        };

        const deleted = await softDeleteTransfer(conn, id, userId);
        if (!deleted) {
            throw new ConflictError('No se pudo eliminar la transferencia');
        }
    });
};