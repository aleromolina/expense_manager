// Valida importes monetarios compatibles con DECIMAL(15,2)
export const isValidMoney = (
    value: unknown,
    allowZero = true
): value is string => {

    if (
        typeof value !== 'string' ||
        !/^\d{1,13}(\.\d{1,2})?$/.test(value)
    ) {
        return false;
    }

    // Si no se permite cero, debe existir al menos un dígito distinto de cero
    if (!allowZero && !/[1-9]/.test(value)) {
        return false;
    }

    return true;
};