import express from "express";
import {getByID, getAll, insert, update} from "../controllers/categoriasController.js";
import {validateGetById, validateInsert, validateUpdate} from "../middleware/validation/categoriasValidation.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/', IsAdminJWT, validateInsert, insert);
router.get('/', getAll);

router.put('/:categoriaId', IsAdminJWT, validateUpdate, update);
router.get('/:categoriaId', validateGetById, getByID);

export default router;