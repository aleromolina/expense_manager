import { withTransaction } from "../config/transaction.js";
import { ConflictError, NotFoundError } from "../errors/app.error.js";
import { existsCategoryByName, existsSubCategoryByName, findCategoryById, findCategoryByUserId, hasSubCategory, insertCategory, insertSubCategory, lockCategoryById, updateCategoryById } from "../repositories/category.repository.js";
import type { Category, CreateCategory, CreateSubCategory, UpdateCategory, UpdateSubCategory } from "../types/category.js";



export const createCategoryOrSubCategory = async (userId: number, data: CreateCategory | CreateSubCategory): Promise<Category> => {
    try {
        let id: number | null;
        if ('parent_id' in data) {
            if (await existsSubCategoryByName(userId, data)) {
                throw new ConflictError('Existe una SubCategoria con el mismo nombre');
            }
            id = await insertSubCategory(userId, data);
        } else {
            if (await existsCategoryByName(userId, data)) {
                throw new ConflictError('Existe una categoria con el mismo nombre');
            }
            id = await insertCategory(userId, data);
        }


        if (id === null) {
            throw new NotFoundError('la categoria principal no existe o no es valida');
        }

        const category = await findCategoryById(id, userId);

        if (!category) {
            throw new NotFoundError('No se pudo recuperar la Categoria recien creada');
        }

        return category;


    } catch (error: unknown) {
        if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string' && error.code === 'ER_DUP_ENTRY') {
            throw new ConflictError('Ya existe una categoría con ese nombre');
        }
        throw error;
    }
};


export const getCategory = async (id: number, userId: number): Promise<Category> => {
    const category = await findCategoryById(id, userId);
    if (!category) {
        throw new NotFoundError('La Categoria no existe');
    }
    return category;
};

export const getCategories = async (userId: number): Promise<Category[]> => {
    return await findCategoryByUserId(userId);
};

export const updateCategory = async (id: number, userId: number, data: UpdateCategory): Promise<Category> => {
    await withTransaction(async (conn) => {

        const category = await lockCategoryById(conn, id, userId);
        if (!category) {
            throw new NotFoundError('La categoria no existe');
        };

        if (data.type !== undefined && (await hasSubCategory(conn, id, userId))) {
            throw new ConflictError('No se puede actualizar el tipo de la categoria ya que tiene Sub categorias');
        }

        await updateCategoryById(conn, id, userId, data);
        
    });

    
    const updated = await findCategoryById(id, userId);
        if (!updated) {
            throw new NotFoundError('La categoria no existclee');
        }
    return updated;
}


