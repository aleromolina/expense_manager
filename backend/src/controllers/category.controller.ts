import type { Request, Response } from "express"
import { isNumber, validateCategory, validateUpdateCategory, validateUpdateSubCategory, validateSubCategory } from "../validators/category.validator.js";
import {
    createCategoryOrSubCategory as createCategoryOrSubCategoryService,
    getCategory as getCategoryService,
    getCategories as getCategoriesService,
    updateCategory as updateCategoryService,
    updateSubCategory as updateSubCategoryService,
    deleteCategoryOrSubCategory as deleteCategoryOrSubCategoryService
} from "../services/category.service.js";


export const createCategoryOrSubCategory = async (req: Request, res: Response): Promise<void> => {
    const body: unknown = req.body;


    if (typeof body === 'object' && body !== null && 'parent_id' in body) {
        if (!validateSubCategory(body)) {
            res.status(400).json({
                status: 'error',
                message: 'Los datos de la categoria son incorecctos'
            });
            return;
        };
    } else {
        if (!validateCategory(body)) {
            res.status(400).json({
                status: 'error',
                message: 'Los datos de la categoria son incorecctos'
            });
            return;
        };
    };

    const userId: number = 1;
    const category = await createCategoryOrSubCategoryService(userId, body);

    res.status(200).json({
        status: 'success',
        message: 'Categoria creada correctamente',
        data: category
    });
};



export const getCategory = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);

    if (!isNumber(id) || id === 0) {
        res.status(400).json({
            status: 'error',
            message: 'El id no tiene el formato esperado'
        });
        return;
    };

    const userId: number = 1;
    const category = await getCategoryService(id, userId);

    res.status(200).json({
        status: 'success',
        message: 'Categoria obtenida correctamente',
        data: category
    });
};

export const getCategories = async (_req: Request, res: Response): Promise<void> => {
    const userId: number = 1;
    const categories = await getCategoriesService(userId);

    res.status(200).json({
        status: 'success',
        message: 'Categorias obtenidas correctamente',
        data: categories
    });
};

export const updateCategory = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const body: unknown = req.body;

    if (!isNumber(id) || id === 0) {
        res.status(400).json({
            status: 'error',
            message: 'El id no tiene el formato esperado'
        });
        return;
    };

    if (!validateUpdateCategory(body)) {
        res.status(400).json({
            status: 'error',
            message: 'Los datos ha actualizar son incorecctos'
        });
        return;
    };

    const userId: number = 1;
    const category = await updateCategoryService(id, userId, body);

    res.status(200).json({
        status: 'success',
        message: 'Categoria actualizada correctamente',
        data: category
    });
};


export const updateSubCategory = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const body: unknown = req.body;

    if (!isNumber(id) || id === 0) {
        res.status(400).json({
            status: 'error',
            message: 'El id no tiene el formato esperado'
        });
        return;
    };

    if (!validateUpdateSubCategory(body)) {
        res.status(400).json({
            status: 'error',
            message: 'Los datos ha actualizar son incorecctos'
        });
        return;
    };

    const userId: number = 1;
    const subCategory = await updateSubCategoryService(id, userId, body);

    res.status(200).json({
        status: 'success',
        message: 'Subcategoria actualizada correctamente',
        data: subCategory
    });
};


export const deleteCategoryOrSubCategory = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);

    if (!isNumber(id) || id === 0) {
        res.status(400).json({
            status: 'error',
            message: 'El id no tiene el formato esperado'
        });
        return;
    };

    const userId: number = 1;
    await deleteCategoryOrSubCategoryService(id, userId);
    res.status(200).json({
        status: 'success',
        message: 'Se elimino correctamente la categoria o sub categoria',
        data: id
    });

};