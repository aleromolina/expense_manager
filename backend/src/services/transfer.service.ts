import type { CreateTransfer, Transfer, UpdateTransfer } from "../types/transfer.js";
import { withTransaction } from "../config/transaction.js";
import { availableBalance, findTransferById, findTransfersByUserId, insertTransfer, lockAccountsByIds, lockAccountsForTransfer, lockFindTransferById, softDeleteTransfer, updateTransferById } from "../repositories/transfer.repository.js";
import { ConflictError, NotFoundError } from "../errors/app.error.js";
import { addMoney, isLessThanOrEqual, isNegative, toDecimal } from "../utils/money.js";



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

        // Consultar la transferencia sin bloquearla.
        const initialTransfer = await findTransferById(conn, id, userId);

        if (!initialTransfer) {
            throw new NotFoundError('La transferencia no existe');
        }

        const finalSourceId = data.source_account_id ?? initialTransfer.source_account_id;
        const finalDestId = data.destination_account_id ?? initialTransfer.destination_account_id;
        const finalAmount = data.amount ?? initialTransfer.amount;

        if (finalSourceId === finalDestId) {
            throw new ConflictError('La cuenta de origen debe ser diferente a la cuenta de destino');
        }

        // Identificar todas las cuentas involucradas.
        const accountIds = [...new Set([
            initialTransfer.source_account_id,
            initialTransfer.destination_account_id,
            finalSourceId,
            finalDestId
        ])];

        // Bloquear las cuentas en orden ascendente.
        const accounts = await lockAccountsByIds(conn, accountIds, userId);

        if (accounts.length !== accountIds.length) {
            throw new NotFoundError('Una o ambas cuentas no existen');
        }

        // Bloquear la transferencia.
        const transfer = await lockFindTransferById(conn, id, userId);

        if (!transfer) {
            throw new NotFoundError('La transferencia no existe');
        }

        // Verificar que sus cuentas no hayan cambiado.
        if (
            transfer.source_account_id !== initialTransfer.source_account_id ||
            transfer.destination_account_id !== initialTransfer.destination_account_id
        ) {
            throw new ConflictError('La transferencia fue modificada simultáneamente. Intente nuevamente');
        }

        // Consultar saldo disponible de la cuenta de origen.
        const balanceSource = await availableBalance(conn, finalSourceId, userId, id);

        if (balanceSource === null || !isLessThanOrEqual(finalAmount, balanceSource)) {
            throw new ConflictError('No tiene suficiente saldo para completar la operación');
        }

        // Comprobar que la cuenta de destino no quede en negativo.
        const balanceDestination = await availableBalance(conn, finalDestId, userId, id);

        if (balanceDestination === null) {
            throw new NotFoundError('La cuenta de destino no existe');
        }

        if (isNegative(addMoney(balanceDestination, finalAmount))) {
            throw new ConflictError('La operación dejaría el saldo de la cuenta de destino en negativo');
        }

        // Si cambia la cuenta de destino, comprobar también la anterior.
        if (transfer.destination_account_id !== finalDestId) {

            const balanceOldDestination = await availableBalance(conn, transfer.destination_account_id, userId, id);

            if (balanceOldDestination === null || isNegative(toDecimal(balanceOldDestination))) {
                throw new ConflictError('La operación dejaría el saldo de la cuenta de destino anterior en negativo');
            }
        }

        // Actualizar transferencia.
        const updated = await updateTransferById(conn, id, userId, data);

        if (!updated) {
            throw new ConflictError('No se pudo actualizar la transferencia');
        }

        const transferUpdated = await findTransferById(conn, id, userId);

        if (!transferUpdated) {
            throw new NotFoundError('No se pudo recuperar la transferencia actualizada');
        }

        return transferUpdated;
    });
};




export const deleteTransfer = async (id: number, userId: number): Promise<void> => {

    await withTransaction(async (conn) => {

        //Consultar la transferencia sin bloquearla.
        const initialTransfer = await findTransferById(conn, id, userId);

        if (!initialTransfer) {
            throw new NotFoundError('La transferencia no existe');
        }

        //Bloquear las dos cuentas en orden ascendente.
        const accounts = await lockAccountsByIds(conn,[ initialTransfer.source_account_id, initialTransfer.destination_account_id ], userId);
        if (accounts.length !== 2) {
            throw new NotFoundError('Las cuentas no existen');
        }

        // Bloquear la transferencia.
        const transfer = await lockFindTransferById(conn, id, userId);

        if (!transfer) {
            throw new NotFoundError('La transferencia no existe');
        }

        // Verificar que las cuentas sigan siendo las mismas.
        if (
            transfer.source_account_id !== initialTransfer.source_account_id ||
            transfer.destination_account_id !== initialTransfer.destination_account_id
        ) {
            throw new ConflictError('La transferencia fue modificada simultáneamente. Intente nuevamente');
        }

        // Calcular el saldo de destino excluyendo esta transferencia.
        const balanceDestination = await availableBalance(conn, transfer.destination_account_id, userId, id);

        if (balanceDestination === null) {
            throw new NotFoundError('La cuenta de destino no existe');
        }

        if (isNegative(toDecimal(balanceDestination))) {
            throw new ConflictError('La operación dejaría el saldo de la cuenta de destino en negativo');
        }

        // Eliminar lógicamente la transferencia.
        const deleted = await softDeleteTransfer(conn, id, userId);

        if (!deleted) {
            throw new ConflictError('No se pudo eliminar la transferencia');
        }
    });
};
