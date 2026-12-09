import express from "express";
import {getByID, getAll, insert, update} from "../controllers/proveedoresController.js";
import {validateGetById, validateInsert, validateUpdate} from "../middleware/validation/proveedoresValidation.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/', IsAdminJWT, validateInsert, insert);
router.get('/', getAll);

router.put('/:proveedorId', IsAdminJWT, validateUpdate, update);
router.get('/:proveedorId', validateGetById, getByID);

export default router;