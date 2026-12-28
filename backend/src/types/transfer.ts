export interface Transfer {
    id: number;
    user_id: number;
    source_account_id: number;
    destination_account_id: number;
    description: string;
    amount: string;
    transfer_date: Date;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
};

export type CreateTransfer = Omit<Transfer, "id" | "user_id" | "created_at" | "updated_at" | "deleted_at" | "transfer_date"> & {
    transfer_date: string;
};
export type UpdateTransfer = Partial<CreateTransfer>;
export type TransferSummary = Pick<Transfer, "id" | "source_account_id" | "destination_account_id" | "description" | "amount">;