import { withTransaction } from "../config/transaction.js";
import { ConflictError, NotFoundError } from "../errors/app.error.js";
import { existsCategoryByName, existsSubCategoryByName, findCategoryById, findCategoryByUserId, hasSubCategory, hasTransactions, insertCategory, insertSubCategory, lockCategoryById, updateCategoryById, updateSubCategoryById, deleteCategoryById, isValidParentCategory } from "../repositories/category.repository.js";
import type { Category, CategoryWithSubcategories, CreateCategory, CreateSubCategory, UpdateCategory, UpdateSubCategory } from "../types/category.js";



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

export const getCategories = async (userId: number): Promise<CategoryWithSubcategories[]> => {
    const allCategories = await findCategoryByUserId(userId);
    const categories: CategoryWithSubcategories[] = [];

    for (const category of allCategories) {
        if (category.parent_id === null) {
            const children = allCategories.filter((sub) => sub.parent_id === category.id);

            categories.push({
                ...category,
                subcategories: children,
            });
        }
    }

    return categories;
};

export const updateCategory = async (id: number, userId: number, data: UpdateCategory): Promise<Category> => {
    try {
        await withTransaction(async (conn) => {

            const category = await lockCategoryById(conn, id, userId);
            if (!category) {
                throw new NotFoundError('La categoria no existe');
            };

            if (category.parent_id !== null) {
                throw new ConflictError('No es una Categoria principal')
            };

            const typeChanged = data.type !== undefined && data.type !== category.type;

            if (typeChanged && (await hasSubCategory(conn, id, userId))) {
                throw new ConflictError('No se puede actualizar el tipo de la categoria ya que tiene Sub categorias');
            };

            await updateCategoryById(conn, id, userId, data);

        });


        const updated = await findCategoryById(id, userId);
        if (!updated) {
            throw new NotFoundError('La categoria no existe');
        }
        return updated;

    } catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string' && error.code === 'ER_DUP_ENTRY') {
            throw new ConflictError('Ya existe una categoria con ese nombre');
        }

        throw error;
    }
}


export const updateSubCategory = async (id: number, userId: number, data: UpdateSubCategory): Promise<Category> => {
    try {
        await withTransaction(async (conn) => {

            const subCategory = await lockCategoryById(conn, id, userId);
            if (!subCategory) {
                throw new NotFoundError('La sub categoria no existe');
            };

            if (subCategory.parent_id === null) {
                throw new ConflictError('No es una Sub Categoria')
            };


            const parentChanged = data.parent_id !== undefined && data.parent_id !== subCategory.parent_id;

            if (parentChanged && (await hasTransactions(conn, id, userId))) {
                throw new ConflictError('No se puede cambiar el padre porque tiene transacciones');
            }

            if (parentChanged && data.parent_id !== undefined) {
                if (!(await isValidParentCategory(conn, data.parent_id, userId))) {
                    throw new ConflictError('La categoria padre no existe');
                }
            }

            await updateSubCategoryById(conn, id, userId, data);

        });


        const updated = await findCategoryById(id, userId);
        if (!updated) {
            throw new NotFoundError('La sub categoria no existe');
        }
        return updated;

    } catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string' && error.code === 'ER_DUP_ENTRY') {
            throw new ConflictError('Ya existe una categoria con ese nombre');
        }

        throw error;
    }

};


export const deleteCategoryOrSubCategory = async (id: number, userId: number): Promise<void> => {
    await withTransaction(async (conn) => {
        const category = await lockCategoryById(conn, id, userId);

        if (!category) {
            throw new NotFoundError('La categoria no existe');
        }

        if ((await hasTransactions(conn, id, userId) || (await hasSubCategory(conn, id, userId)))) {
            throw new ConflictError('La categoria tiene transacciones o Tiene Subcategorias asociadas');
        }

       await deleteCategoryById(conn, id, userId);
    });

}
