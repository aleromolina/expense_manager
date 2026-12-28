
/**
 * UTILIDADES PARA EL MANEJO DE VALORES MONETARIOS
 *
 * ¿Por qué existe este archivo?
 *
 * En JavaScript, el tipo number utiliza una representación binaria
 * que puede producir imprecisiones al realizar operaciones decimales.
 *
 * Ejemplo:
 * 0.1 + 0.2 = 0.30000000000000004
 *
 * Además, MySQL almacena nuestros importes utilizando DECIMAL(15,2),
 * y mysql2 puede entregarlos como string, por ejemplo: "15000.50".
 *
 * Para evitar problemas de precisión utilizamos decimal.js.
 *
 * Este archivo centraliza las conversiones, comparaciones y operaciones
 * matemáticas relacionadas con dinero.
 *
 * IMPORTANTE:
 * No debemos realizar operaciones monetarias directamente con number.
 * Debemos utilizar estas funciones y trabajar con Decimal.
 */

import { Decimal } from "decimal.js";

/**
 * Convierte un valor monetario a Decimal.
 *
 * Recibe:
 * - string: valor monetario proveniente de MySQL o de la API.
 *
 * Devuelve:
 * - Un objeto Decimal para trabajar con precisión decimal.
 */
export const toDecimal = (value: string): Decimal => {
    return new Decimal(value);
};

/**
 * Comprueba si el primer valor es mayor que el segundo.
 *
 * Ejemplo:
 * isGreaterThan("200.50", "100.50") -> true
 *
 * Devuelve un boolean.
 */
export const isGreaterThan = (
    value1: string,
    value2: string 
): boolean => {
    return toDecimal(value1).greaterThan(toDecimal(value2));
};


/**
 * Comprueba si dos valores monetarios son iguales.
 */
export const isEqual = (value1: string, value2: string): boolean => {
    return toDecimal(value1).equals(toDecimal(value2));
};

/**
 * Comprueba si el primer valor es menor o igual que el segundo.
 *
 * Ejemplo:
 * isLessThanOrEqual("100.00", "100.00") -> true
 *
 * Esta función será útil para comprobar si una cuenta
 * tiene saldo suficiente para realizar un gasto o transferencia.
 */
export const isLessThanOrEqual = (
    value1: string,
    value2: string 
): boolean => {
    return toDecimal(value1).lessThanOrEqualTo(toDecimal(value2));
};

/**
 * Suma dos valores monetarios.
 *
 * Ejemplo:
 * addMoney("100.50", "50.25") -> Decimal("150.75")
 *
 * Devuelve Decimal, no number, para conservar la precisión
 * y permitir continuar realizando operaciones matemáticas.
 */
export const addMoney = (
    value1: string,
    value2: string
): Decimal => {
    return toDecimal(value1).plus(toDecimal(value2));
};

/**
 * Resta dos valores monetarios.
 *
 * Ejemplo:
 * subtractMoney("100.50", "50.25") -> Decimal("50.25")
 *
 * También devuelve Decimal para poder encadenar operaciones.
 */
export const subtractMoney = (
    value1: string,
    value2: string
): Decimal => {
    return toDecimal(value1).minus(toDecimal(value2));
};


/**
 * Comprueba si un valor Decimal es negativo.
 *
 * Recibe un Decimal y devuelve true si su valor es menor que cero.
 */
export const isNegative = (value: Decimal): boolean => {
    return value.isNegative();
};

/**
 * Convierte un Decimal a string con exactamente dos decimales.
 *
 * Ejemplos:
 * formatMoney(Decimal("1500.5")) -> "1500.50"
 * formatMoney(Decimal("2500"))   -> "2500.00"
 *
 * Utilizamos string porque queremos evitar convertir nuevamente
 * el resultado a number y perder la precisión decimal.
 *
 * Será útil al preparar los importes que devolverá nuestra API.
 */
export const formatMoney = (value: Decimal): string => {
    return value.toFixed(2);
};
