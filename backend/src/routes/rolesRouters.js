import express from "express";
import {getByID, getAll, insert, update} from "../controllers/rolesController.js";
import {validateGetById, validateInsert, validateUpdate} from "../middleware/validation/rolesValidation.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";

const router = express.Router();

router.use(authenticationJWT);
router.use(IsAdminJWT);

router.post('/', validateInsert, insert);
router.get('/', getAll);

router.put('/:rolId', validateUpdate, update);
router.get('/:rolId', validateGetById, getByID);

export default router;