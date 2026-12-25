import { Router } from "express";
import {
    createTransfer,
    deleteTransfer,
    getTransfers,
    updateTransfer
} from "../controllers/transfer.controller.js";

const router = Router();

router.post('/', createTransfer);
router.get('/', getTransfers);
router.patch('/:id', updateTransfer);
router.delete('/:id', deleteTransfer);

export default router;