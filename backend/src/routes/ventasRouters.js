import express from "express";
import {getByID, getAll, insert, update, confirm, anular} from "../controllers/ventasController.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";
import {
    validateConfirmarVenta,
    validateGetById,
    validateInsert,
    validateUpdate,
    validateAnular
} from "../middleware/validation/ventasValidation.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/', validateInsert, insert);
router.get('/', getAll);

router.put('/:ventaId', validateUpdate, update);
router.get('/:ventaId', validateGetById, getByID);

router.post('/:ventaId/confirm', validateConfirmarVenta, confirm);
router.post('/:ventaId/anular', IsAdminJWT, validateAnular, anular);

export default router;