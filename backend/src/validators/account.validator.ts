import type { CreateAccount, AccountType, UpdateAccount } from "../types/account.js";
import { isValidMoney } from "./money.validator.js";


// Comprueba que el valor pertenezca a AccountType
const isTypeAccount = (type: unknown): type is AccountType => {
    return (
        type === 'cash' ||
        type === 'bank' ||
        type === 'digital_wallet' ||
        type === 'other'
    );
};

export const isNumber = (value: unknown): value is number => {
    return (
        typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= 0 && value <= 4294967295
    );
}

const isString = (value: unknown, maxLength = 80): value is string => {
    return (
        typeof value === 'string' &&
        value.trim().length > 0 &&
        value.length <= maxLength
    );
};


// Comprueba que los datos recibidos tengan la estructura esperada
export const validateAccount = (account: unknown): account is CreateAccount => {
    return (
        typeof account === 'object' &&
        account !== null &&
        'name' in account &&
        'type' in account &&
        'initial_balance' in account &&
        isString(account.name, 80) &&
        isTypeAccount(account.type) &&
        isValidMoney(account.initial_balance)
    );
};




export const validateUpdateAccount = (data: unknown): data is UpdateAccount => {
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return false;
    }

    const account = data as Record<string, unknown>;
    //Validamos que los campos correspondan
    const allowedFields = ['name', 'type', 'initial_balance'];
    const keys = Object.keys(account);

    if (keys.some((key) => !allowedFields.includes(key))) {
        return false;
    }

    if (keys.length === 0) {
        return false;
    }

    if ('name' in account && !isString(account.name, 80)) return false;
    if ('type' in account && !isTypeAccount(account.type)) return false;
    if ('initial_balance' in account && !isValidMoney(account.initial_balance)) return false;

    return true;
};

