import express from "express";
import {getByID, getAll, insert, insertConStock, update} from "../controllers/productosController.js";
import {
    validateGetById,
    validateInsert,
    validateInsertConStock,
    validateUpdate
} from "../middleware/validation/productosValidation.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/', IsAdminJWT, validateInsert, insert);
router.post('/con-stock', IsAdminJWT, validateInsertConStock, insertConStock);
router.get('/', getAll);

router.put('/:productoId', IsAdminJWT, validateUpdate, update);
router.get('/:productoId', validateGetById, getByID);

export default router;