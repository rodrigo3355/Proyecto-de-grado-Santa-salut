import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

const schemaBody = Joi.object({
    nombre: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    rolId: Joi.number().integer().positive().required(),
    activo: Joi.boolean().required(),
    baneado: Joi.boolean().required(),
})

const schemaParams = Joi.object({
    usuarioId: Joi.number().integer().positive().required(),
})
export const validateInsert = (req, res, next) => {
    const {error} = schemaBody.validate(req.body, {abortEarly: false});


    if (error) {
        return respondErrorJoi(res, error);
    }

    next();
}

export const validateUpdate = (req, res, next) => {
    const schema = Joi.object({
        body: schemaBody,
        params: schemaParams
    })


    const {error} = schema.validate({
        params: req.params,
        body: req.body
    }, {abortEarly: false});

    if (error) {
        if (error.details.some(d => d.path.includes('usuarioId'))) {
            return respondErrorDefault(res, 400, 'ID de usuario inválido');
        }
        return respondErrorJoi(res, error);
    }

    next();
}

export const validateGetByID = (req, res, next) => {
    const {error} = schemaParams.validate(req.params,{abortEarly: false});

    if (error) {
        return respondErrorDefault(res, 400, 'ID de usuario inválido');
    }

    next();
}