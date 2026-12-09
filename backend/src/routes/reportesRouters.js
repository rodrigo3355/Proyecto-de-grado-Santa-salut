import express from "express";
import {cajaId, estadisticas, ventasUltimosDias} from "../controllers/reportesController.js";
import {validateCajaId, validateDias} from "../middleware/validation/reporteValidation.js";
import {authenticationJWT} from "../middleware/filters/authFilter.js";

const router = express.Router();

router.use(authenticationJWT);

router.get('/estadisticas', estadisticas);
router.get('/ventas-ultimos-dias', validateDias, ventasUltimosDias);
router.get('/caja/:cajaId', validateCajaId, cajaId);

export default router;