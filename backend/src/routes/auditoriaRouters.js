import express from "express";
import {getAll} from "../controllers/auditoriaController.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";
import {validateGetAll} from "../middleware/validation/auditoriaValidation.js";


const router = express.Router();

router.get("/", authenticationJWT, IsAdminJWT, validateGetAll, getAll);

export default router;