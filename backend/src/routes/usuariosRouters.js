import express from "express";
import {getByID, getAll, insert, update} from "../controllers/usuariosController.js";
import {validateGetByID, validateInsert, validateUpdate} from "../middleware/validation/usuariosValidation.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";

const router = express.Router();

router.use(authenticationJWT);
router.use(IsAdminJWT);

router.post('/', validateInsert, insert);
router.get('/', getAll);

router.put('/:usuarioId', validateUpdate, update);
router.get('/:usuarioId', validateGetByID, getByID);

export default router;