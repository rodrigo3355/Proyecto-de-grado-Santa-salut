import express from "express";
import {getByID, getAll, insert, update, cerrarCajaSession, getActiva} from "../controllers/cajaSessionController.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";
import {
    validateCerrarCaja,
    validateGetById,
    validateInsert,
    validateUpdate
} from "../middleware/validation/cajaSessionValidation.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/', validateInsert, insert);
router.get('/', getAll);
router.get('/activa', getActiva);

router.put('/:cajaSessionId', IsAdminJWT, validateUpdate, update);
router.get('/:cajaSessionId', validateGetById, getByID);

router.post('/:cajaSessionId/cerrar', validateCerrarCaja, cerrarCajaSession);

export default router;