import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

const schemaBody = Joi.object({
    productoId: Joi.number().integer().positive().required(),
    proveedorId: Joi.number().integer().positive().required(),
    costoUnitario: Joi.number().positive().required(),
    cantidadInicial: Joi.number().integer().min(0).required(),
    cantidadDisponible: Joi.number().integer().min(0).required(),
    fechaVencimiento: Joi.string().isoDate().required()
})
const schemaParams = Joi.object({inventarioId: Joi.number().integer().positive().required()});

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
        if (error.details.some(d => d.path.includes('inventarioId'))) {
            return respondErrorDefault(res, 400, 'ID de inventario inválido');
        }
        return respondErrorJoi(res, error);
    }

    next();
}

export const validateGetById = (req, res, next) => {
    const {error} = schemaParams.validate(req.params);

    if (error) return respondErrorDefault(res, 400, 'ID de inventario invalido');

    next();
}