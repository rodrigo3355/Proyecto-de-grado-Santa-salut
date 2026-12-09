import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

const schemaParams = Joi.object({detalleVentaId: Joi.number().integer().positive().required()})
const schemaBody = Joi.object({
    ventaId: Joi.number().integer().positive().required(),
    productoId: Joi.number().integer().positive().required(),
    inventarioId: Joi.number().integer().positive().required(),
    cantidad: Joi.number().integer().positive().required(),
    precioUnitario: Joi.number().positive().optional(),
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
        if (error.details.some(d => d.path.includes('detalleVentaId'))) {
            return respondErrorDefault(res, 400, 'ID de detalle de venta');
        }
        return respondErrorJoi(res, error);
    }

    next();
}

export const validateGetById = (req, res, next) => {
    const {error} = schemaParams.validate(req.params);

    if (error) return respondErrorDefault(res,400,'ID de detalle de venta');

    next();
}