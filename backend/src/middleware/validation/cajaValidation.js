import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

function filterById(req, res, next) {
    const schema = Joi.object({
        cajaId: Joi.number().integer().positive().required(),
    })

    const {error} = schema.validate(req.params, {abortEarly: false});

    if (error) {
        return respondErrorDefault(res, 400, 'ID de caja invalido');
    }

    next();
}

export const validateInsert = (req, res, next) => {
    const {error} = Joi.object({}).validate(req.body, {abortEarly: false});

    if (error) return respondErrorJoi(res, error);

    next();
}

export const validateUpdate = (req, res, next) => {
    return filterById(req, res, next);
}

export const validateGetById = (req, res, next) => {
    return filterById(req, res, next);
}