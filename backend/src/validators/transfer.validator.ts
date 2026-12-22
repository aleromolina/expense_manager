import { CreateTransfer, UpdateTransfer } from "../types/transfer.js";


export const isNumber = (value: unknown): value is number => {
    return (
        typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= 1 && value <= 4294967295
    );
}


export const isValidTransferDescription = (value: unknown, maxLength = 255): value is string => {
    return (
        typeof value === 'string' &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength
    );
}

export const isValidTransferAmount = (value: unknown): value is number => {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        return false;
    }

    return /^\d+(\.\d{1,2})?$/.test(value.toString());
};


export const isValidTransferDate = (value: unknown): value is string  => {
    let parsedDate: Date;

    if (typeof value === 'string' && value.trim() !== '') {
        parsedDate = new Date(value);
    } else {
        return false;
    }

    const timestamp = parsedDate.getTime();
    return !Number.isNaN(timestamp) && timestamp <= Date.now();
};


export const validateTransfer = (data: unknown): data is CreateTransfer => {    
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return false;
    };

    const transferData = data as Record<string, unknown>;
    const allowedFields = ['source_account_id', 'destination_account_id', 'description', 'amount', 'transfer_date'];
    const keys = Object.keys(transferData);

    if (keys.some((key) => !allowedFields.includes(key))) {
        return false;
    }

    if (keys.length === 0) {
        return false;
    }

    if (
    !('source_account_id' in transferData) ||
    !isNumber(transferData.source_account_id) ||

    !('destination_account_id' in transferData) ||
    !isNumber(transferData.destination_account_id) ||

    !('description' in transferData) ||
    !isValidTransferDescription(transferData.description) ||

    !('amount' in transferData) ||
    !isValidTransferAmount(transferData.amount) ||

    !('transfer_date' in transferData) ||
    !isValidTransferDate(transferData.transfer_date)
    ) return false;


    return true;
};


export const validateUpdateTransfer = (data: unknown): data is UpdateTransfer => {
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return false;
    };

    const transferData = data as Record<string, unknown>;
    const allowedFields = ['source_account_id', 'destination_account_id', 'description', 'amount', 'transfer_date'];
    const keys = Object.keys(transferData);

    if (keys.some((key) => !allowedFields.includes(key))) {
        return false;
    }

    if (keys.length === 0) {
        return false;
    }

    if('source_account_id' in transferData && !isNumber(transferData.source_account_id)) return false;
    if('destination_account_id' in transferData && !isNumber(transferData.destination_account_id)) return false;
    if('description' in transferData && !isValidTransferDescription(transferData.description)) return false;
    if('amount' in transferData && !isValidTransferAmount(transferData.amount)) return false;
    if('transfer_date' in transferData && !isValidTransferDate(transferData.transfer_date)) return false;


    return true;

};
