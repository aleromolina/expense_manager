export type CategoryType = 
    | "expense"
    | "income";

export interface Category {
    id: number;
    user_id: number;
    parent_id: number | null;
    name: string;
    type: CategoryType;
    created_at: Date;
    updated_at: Date;
};

export type CreateCategory = Omit<Category, "id" | "user_id"  | "parent_id" |"created_at" | "updated_at">;
export type CreateSubCategory = Omit<Category, "id" | "user_id" | "type" |"created_at" | "updated_at">
export type UpdateCategory = Partial<CreateCategory>;
export type UpdateSubCategory = Partial<Omit<CreateSubCategory, "parent_id">> & { parent_id?: number };
export type CategorySummary = Pick<Category, "id" | "name" | "parent_id" | "type">;

export interface CategoryWithSubcategories extends Category {
    subcategories: Category[];
}