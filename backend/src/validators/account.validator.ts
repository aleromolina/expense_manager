import type { CreateAccount, AccountType } from "../types/account.js";


// Comprueba que el valor pertenezca a AccountType
const isTypeAccount = (type: unknown): type is AccountType => {
    return (
        type === 'cash' ||
        type === 'bank' ||
        type === 'digital_wallet' ||
        type === 'other'
    );
};

const isNumber = (value: unknown): value is number => {
    return(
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
        isNumber(account.initial_balance)
    );
};
