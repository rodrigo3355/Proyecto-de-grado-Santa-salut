import express from "express";
import {getByID, getAll, insert, update} from "../controllers/movimientosCajaController.js";
import {validateGetById, validateInsert, validateUpdate} from "../middleware/validation/movimientosCajaValidation.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/', IsAdminJWT, validateInsert, insert);
router.get('/', getAll);

router.put('/:movimientoCajaId', IsAdminJWT, validateUpdate, update);
router.get('/:movimientoCajaId', validateGetById, getByID);

export default router;