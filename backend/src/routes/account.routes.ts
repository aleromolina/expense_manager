import {Router} from 'express';
import { createAccount } from '../controllers/account.controller.js';


const router = Router();

//Creacion de Cuenta se envia la peticion al Controller
router.post('/', createAccount);

export default router;