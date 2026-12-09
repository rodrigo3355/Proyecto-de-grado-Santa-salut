import Joi from "joi";
import {METODO_PAGO} from "../../lib/enums.js";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

const schemaBody = Joi.object({
    clienteId: Joi.number().integer().positive().required(),
    cajaSessionId: Joi.number().integer().positive().required(),
    fecha: Joi.any().strip(),
    metodoPago: Joi.string().valid(...Object.values(METODO_PAGO)).required()
        .messages({
            'any.only': `El método de pago debe ser: ${Object.values(METODO_PAGO).join(', ')}`,
            'any.required': 'El método de pago es obligatorio'
        })
});

const schemaParams = Joi.object({
    ventaId: Joi.number().integer().positive().required()
});

export const validateInsert = (req, res, next) => {
    const {error} = schemaBody.validate(req.body,{abortEarly: false});

    if(error) return respondErrorJoi(res,error);

    next();
};

export const validateUpdate = (req, res, next) => {
    const schema = Joi.object({
        body: schemaBody,
        params: schemaParams
    });
    const {error} = schema.validate({params: req.params, body: req.body}, {abortEarly: false});

    if (error) {
        if (error.details.some(d => d.path.includes('ventaId'))) {
            return respondErrorDefault(res, 400, 'ID de venta inválido');
        }
        return respondErrorJoi(res, error);
    }

    next();
};

export const validateGetById = (req, res, next) => {
    const {error} = schemaParams.validate(req.params,{abortEarly: false});

    if (error) return respondErrorDefault(res,400,'ID de venta inválido');

    next();
};

export const validateConfirmarVenta = (req, res, next) => {
    const {error} = schemaParams.validate(req.params,{abortEarly: false});

    if (error) return respondErrorDefault(res,400,'ID de venta inválido');

    next();
};

export const validateAnular = (req, res, next) => {
    const schema = Joi.object({
        body: Joi.object({
            motivo: Joi.string().required().max(500)
        }),
        params: schemaParams
    })
    const {error} = schema.validate({params: req.params, body: req.body}, {abortEarly: false});

    if (error) {
        if (error.details.some(d => d.path.includes('ventaId'))) {
            return respondErrorDefault(res, 400, 'ID de venta inválido');
        }
        return respondErrorJoi(res, error);
    }

    next();
}