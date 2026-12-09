import express from "express";
import {
    getByID,
    getAll,
    insert,
    update,
    abonarDeuda,
    cargarDeudaCliente,
    getAbonosCliente
} from "../controllers/clientesController.js";
import {authenticationJWT, IsAdminJWT} from "../middleware/filters/authFilter.js";
import {
    validateAbonar, validateCargarDeuda,
    validateGetById,
    validateInsert,
    validateUpdate
} from "../middleware/validation/clientesValidation.js";

const router = express.Router();

router.use(authenticationJWT);

router.post('/abonar', IsAdminJWT, validateAbonar, abonarDeuda);
router.post('/', IsAdminJWT, validateInsert, insert);
router.post('/cargar-deuda', IsAdminJWT, validateCargarDeuda, cargarDeudaCliente);

router.get('/', getAll);

router.put('/:clienteId', IsAdminJWT, validateUpdate, update);
router.get('/:clienteId', validateGetById, getByID);
router.get('/:clienteId/abonos', validateGetById, getAbonosCliente);


export default router;