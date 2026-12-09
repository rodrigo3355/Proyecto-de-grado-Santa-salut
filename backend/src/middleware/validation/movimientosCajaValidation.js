import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";
import {MOVIMIENTO_TIPO} from "../../lib/enums.js";

const schemaBody = Joi.object({
    cajaSessionId: Joi.number().integer().positive().required(),
    tipo: Joi.string().valid(...Object.values(MOVIMIENTO_TIPO)).required(),
    monto: Joi.number().positive().required(),
    descripcion: Joi.string().optional().allow(null),
});

const schemaParams = Joi.object({movimientoCajaId: Joi.number().integer().positive().required()})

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
        if (error.details.some(d => d.path.includes('movimientoCajaId'))) {
            return respondErrorDefault(res, 400, 'ID de movimiento de caja inválido');
        }
        return respondErrorJoi(res, error);
    }

    next();
}

export const validateGetById = (req, res, next) => {
    const {error} = schemaParams.validate(req.params);

    if(error) return respondErrorDefault(res, 400,'ID de movimiento de caja inválido');

    next();
}