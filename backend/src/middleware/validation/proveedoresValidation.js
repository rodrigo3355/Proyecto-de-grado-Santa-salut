import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

const schemaBody = Joi.object({
    nombre: Joi.string().required(),
    ci: Joi.string().min(6).required(),
    telefono: Joi.string().max(20).min(8)
        .pattern(/^[+]?[\d\s-]{7,19}$/)
        .required()
        .messages({
            'string.pattern.base': 'El teléfono debe contener solo números, espacios, guiones y un prefijo + opcional',
            'string.min': 'El teléfono debe tener al menos 8 dígitos',
            'string.max': 'El teléfono no puede exceder 20 caracteres'
        })
})

const schemaParams = Joi.object({
    proveedorId: Joi.number().integer().positive().required(),
})

export const validateInsert = (req, res, next) => {
    const {error} = schemaBody.validate(req.body, {abortEarly: false});

    if(error) return respondErrorJoi(res,error);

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

    if(error) return respondErrorJoi(res, error);
    /*
    if (error) {
        const isIdError = error.details.some(d => d.path.includes('proveedorId'));

        if (isIdError) {
            return res.status(400).json({error: 'ID de proveedor invalido'});
        }
        return res.status(400).json({error: error.details[0].message});
    }*/
    next();
}

export const validateGetById = (req, res, next) => {
    const {error} = schemaParams.validate(req.params);

    if(error) return respondErrorDefault(res,400 ,'ID de proveedor invalido');

    next();
}