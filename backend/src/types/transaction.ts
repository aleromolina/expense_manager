export type  TransactionType = 
    | "expense"
    | "income";

export interface Transaction {
    id: number;
    user_id: number;
    account_id: number;
    category_id: number;
    description: string;
    amount: string;
    type: TransactionType;
    transaction_date: Date;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
};



export type CreateTransaction = Omit<Transaction, "id" | "user_id" | "created_at" | "updated_at" | "deleted_at" | "transaction_date" > & {transaction_date: string};
export type UpdateTransaction = Partial<CreateTransaction>;
export interface TransactionFilters {
    type?: TransactionType;
    account_id?: number;
    category_id?: number;
    description?: string;
    startDate?: string;
    endDate?: string;
    minAmount?: string;
    maxAmount?: string;

};

export interface TransactionPagination {
    page?: number;
    limit?: number;
};


export type TransactionSortBy = 
    | "transaction_date"
    | "amount"
    | "description";

export type SortOrder = 
    | "ASC"
    | "DESC";

export interface TransactionSorting {
    sortBy?: TransactionSortBy;
    sortOrder?: SortOrder;
}