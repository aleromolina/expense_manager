export type AccountType =
    | 'cash'
    | 'bank'
    | 'digital_wallet'
    | 'other';

export interface Account {
    id: number;
    user_id: number;
    name: string;
    type: AccountType;
    initial_balance: string;
    created_at: Date;
    updated_at: Date;
}

//Crear cuenta Nueva
export type CreateAccount = Omit<Account, "id" | "user_id" | "created_at" | "updated_at">;
//Actualizar Cuenta
export type UpdateAccount = Partial<CreateAccount>;
//Realizar Operacion con las cuentas
export type AccountSummary = Pick<Account, "id" | "name" | "type">;