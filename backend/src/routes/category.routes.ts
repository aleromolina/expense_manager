import { Router } from "express"
import { createCategoryOrSubCategory, deleteCategoryOrSubCategory, getCategories, getCategory, updateCategory, updateSubCategory } from "../controllers/category.controller.js";

const router = Router();

router.post('/', createCategoryOrSubCategory);
router.get('/:id', getCategory);
router.get('/', getCategories);
router.patch('/:id/category', updateCategory);
router.patch('/:id/subCategory', updateSubCategory);
router.delete('/:id', deleteCategoryOrSubCategory);

export default router;