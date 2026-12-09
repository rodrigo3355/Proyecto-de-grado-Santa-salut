import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

const schemaBody = Joi.object({
    nombre: Joi.string().required(),
})

const schemaParams = Joi.object({
    rolId: Joi.number().integer().positive().required(),
})

export const validateInsert = (req, res, next) => {
    const {error} = schemaBody.validate(req.body, {abortEarly: false});

    if (error) return respondErrorJoi(res, error);

    next();
}
export const validateUpdate = (req, res, next) => {
    const schema = Joi.object({
        body: schemaBody, params: schemaParams
    });

    const {error} = schema.validate({
        params: req.params,
        body: req.body
    }, {abortEarly: false});

    if (error) {
        if (error.details.some(d => d.path.includes('rolId'))) {
            return respondErrorDefault(res, 400, 'ID de rol invalido');
        }
        return respondErrorJoi(res, error);
    }
    next();
}

export const validateGetById = (req, res, next) => {
    const {error} = schemaParams.validate(req.params, {abortEarly: false});

    if (error) return respondErrorDefault(res, 400, 'ID de rol invalido');

    next();
}