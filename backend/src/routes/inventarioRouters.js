import express from "express";
import {getByID, getAll, insert, update, disponible} from "../controllers/inventariosController.js";
import {validateGetById, validateInsert, validateUpdate} from "../middleware/validation/inventarioValidation.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/', IsAdminJWT, validateInsert, insert);

router.get('/', getAll);
router.get('/disponible', disponible);

router.put('/:inventarioId', IsAdminJWT, validateUpdate, update);
router.get('/:inventarioId', validateGetById, getByID);


export default router;