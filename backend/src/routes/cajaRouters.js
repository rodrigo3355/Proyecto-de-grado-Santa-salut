import express from "express";
import {getByID, getAll, insert, update} from "../controllers/cajaController.js";
import {authenticationJWT} from "../middleware/filters/authFilter.js";
import {validateGetById, validateInsert, validateUpdate} from "../middleware/validation/cajaValidation.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/', validateInsert, insert);
router.get('/', getAll);

router.put('/:cajaId', validateUpdate, update);
router.get('/:cajaId', validateGetById, getByID);

export default router;