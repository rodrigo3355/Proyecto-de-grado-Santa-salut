import Joi from 'joi';
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

const schemaParams = Joi.object({
    clienteId: Joi.number().integer().positive().required()
});

export const validateInsert = (req, res, next) => {
    const schema = Joi.object({
        nombre: Joi.string().max(100).required(),
        ci: Joi.string().min(6).required(),
        telefono: Joi.string().max(20).min(8)
            .pattern(/^[+]?[\d\s-]{7,19}$/)
            .required()
            .messages({
                'string.pattern.base': 'El teléfono debe contener solo números, espacios, guiones y un prefijo + opcional',
                'string.min': 'El teléfono debe tener al menos 8 dígitos',
                'string.max': 'El teléfono no puede exceder 20 caracteres'
            })
    });

    const {error} = schema.validate(req.body, {abortEarly: false});
    if (error) {
        return respondErrorJoi(res, error);
    }
    next();
};

export const validateUpdate = (req, res, next) => {
    const schema = Joi.object({
        body: Joi.object({
            nombre: Joi.string().max(100).required(),
            ci: Joi.string().min(6).required(),
            telefono: Joi.string().max(20).min(8)
                .pattern(/^[+]?[\d\s-]{7,19}$/)
                .required()
                .messages({
                    'string.pattern.base': 'El teléfono debe contener solo números, espacios, guiones y un prefijo + opcional',
                    'string.min': 'El teléfono debe tener al menos 8 dígitos',
                    'string.max': 'El teléfono no puede exceder 20 caracteres'
                })
        }),
        params: schemaParams
    });

    const {error} = schema.validate({
        params: req.params,
        body: req.body
    }, {abortEarly: false});

    if (error) {
        if (error.details.some(d => d.path.includes('clienteId'))) {
            return respondErrorDefault(res, 400, 'ID de cliente inválido');
        }
        return respondErrorJoi(res, error);
    }

    next();
};

export const validateGetById = (req, res, next) => {
    const {error} = schemaParams.validate(req.params);
    if (error) {
        return respondErrorDefault(res,400,'ID de cliente inválido');
    }
    next();
};

export const validateAbonar = (req, res, next) => {
    const schema = Joi.object({
        clienteId: Joi.number().integer().positive().required().messages({
            '*': 'ID de cliente inválido'
        }),
        monto: Joi.number().positive().required().messages({
            '*': 'Monto inválido'
        }),
    });

    const {error} = schema.validate(req.body,{abortEarly: false});
    if (error) {
        return respondErrorJoi(res,error);
    }
    next();
};

export const validateCargarDeuda = (req, res, next) => {
    const schema = Joi.object({
        clienteId: Joi.number().integer().positive().required().messages({
            '*': 'ID de cliente inválido'
        }),
        monto: Joi.number().positive().required().messages({
            'number.positive': 'El monto debe ser positivo',
            'any.required': 'El monto es obligatorio'
        }),
    });
    const {error} = schema.validate(req.body,{abortEarly: false});

    if (error) return respondErrorJoi(res, error);

    next();
};