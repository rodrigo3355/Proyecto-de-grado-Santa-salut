import Joi from 'joi';
import {respondErrorDefault} from "./errors.js";

export const validateLogin = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().max(100).email().required(),
        password: Joi.string().min(6).required()
    });

    const {error} = schema.validate(req.body, {abortEarly: false});

    if (error) {
        return respondErrorDefault(res, 400, 'Usuario o contraseña incorrectos.');
    }

    next();
};