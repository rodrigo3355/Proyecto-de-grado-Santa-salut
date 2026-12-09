import express from "express";
import {getByID, getAll, insert, update} from "../controllers/detalleVentaController.js";
import {validateInsert, validateUpdate, validateGetById} from "../middleware/validation/detalleVentaValidation.js";
import {authenticationJWT} from "../middleware/filters/authFilter.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/', validateInsert, insert);
router.get('/', getAll);

router.put('/:detalleVentaId', validateUpdate, update);
router.get('/:detalleVentaId', validateGetById, getByID);

export default router;