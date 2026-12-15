import {Router} from 'express';
import { createAccount, deleteAccount, getAccount, getAccounts, updateAccount } from '../controllers/account.controller.js';


const router = Router();

//Creacion de Cuenta se envia la peticion al Controller
router.post('/', createAccount);
//Filtrar cuentas por ususuario
router.get('/', getAccounts);
//Filtrar Cuenta individual por usuario
router.get('/:id',getAccount);
//Actualizar la cuenta
router.patch('/:id', updateAccount);
//Eliminar una cuenta
router.delete('/:id', deleteAccount);

export default router;