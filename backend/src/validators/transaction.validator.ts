import { CreateTransaction, TransactionType, UpdateTransaction } from "../types/transaction.js";



export const isNumber = (value: unknown): value is number => {
    return (
        typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= 1 && value <= 4294967295
    );
};

export const isValidTransactionDescription = (value: unknown, maxLength = 255): value is string => {
    return (
        typeof value === 'string' &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength
    );
}

export const isValidTransactionAmount = (value: unknown): value is number => {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > 9999999999999.99 ) {
        return false;
    }

    return /^\d+(\.\d{1,2})?$/.test(value.toString());
};


export const isValidTransactionDate = (value: unknown): value is string => {
    if (typeof value !== 'string') {
        return false;
    }

    const isoUtcRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

    if (!isoUtcRegex.test(value)) {
        return false;
    }

    const parsedDate = new Date(value);
    const timestamp = parsedDate.getTime();

    if (Number.isNaN(timestamp) || timestamp > Date.now()) {
        return false;
    }
    if (parsedDate.toISOString() !== value) {
        return false;
    }

    return true;
};

const isTransactionType = (type: unknown): type is TransactionType => {
    return (
        type === 'expense' ||
        type === 'income'
    );
};

export const validateTransaction = (data: unknown): data is CreateTransaction => {
    if(typeof data !== 'object' || data === null || Array.isArray(data)){
        return false;
    };

    const transactionData = data as Record<string, unknown>;
    const allowedFields = ['account_id','category_id','description','amount','type','transaction_date'];
    const keys = Object.keys(transactionData);

    if(keys.some((key) => !allowedFields.includes(key))){
        return false;
    };

    if(keys.length === 0){
        return false;
    }

    if(
        !('account_id' in transactionData) ||
        !isNumber(transactionData.account_id) ||
        !('category_id' in transactionData) ||
        !isNumber(transactionData.category_id) ||
        !('description' in transactionData) ||
        !isValidTransactionDescription(transactionData.description) ||
        !('amount' in transactionData) ||
        !isValidTransactionAmount(transactionData.amount) ||
        !('type' in transactionData) ||
        !isTransactionType(transactionData.type) ||
        !('transaction_date' in transactionData) ||
        !isValidTransactionDate(transactionData.transaction_date)
    ) return false; 


    return true;  
}


export const validateUpdateTransaction = (data: unknown): data is UpdateTransaction => {
    if(typeof data !== 'object' || data === null || Array.isArray(data)){
        return false;
    };

    const transactionData = data as Record<string, unknown>;
    const allowedFields = ['account_id','category_id','description','amount','type','transaction_date'];
    const keys = Object.keys(transactionData);

    if(keys.some((key) => !allowedFields.includes(key))){
        return false;
    };

    if(keys.length === 0){
        return false;
    }

        if(('account_id' in transactionData) && !isNumber(transactionData.account_id)) return false;
        if(('category_id' in transactionData) && !isNumber(transactionData.category_id)) return false;
        if(('description' in transactionData) && !isValidTransactionDescription(transactionData.description)) return false;
        if(('amount' in transactionData) && !isValidTransactionAmount(transactionData.amount)) return false;
        if(('type' in transactionData) && !isTransactionType(transactionData.type)) return false;
        if(('transaction_date' in transactionData) && !isValidTransactionDate(transactionData.transaction_date)) return false; 


    return true;  
}