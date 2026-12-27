import { Router } from "express";
import { createTransaction, deleteTransaction, getTransactions, updateTransaction } from "../controllers/transaction.controller.js";

const router = Router();

router.post('/', createTransaction);
router.get('/', getTransactions);
router.patch('/:id', updateTransaction);
router.delete('/:id', deleteTransaction);

export default router;