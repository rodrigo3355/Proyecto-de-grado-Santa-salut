import express from "express";
import {Login} from "../controllers/authController.js";
import {validateLogin} from "../middleware/validation/authValidation.js";

const router = express.Router();

router.post('/login', validateLogin, Login)

export default router;