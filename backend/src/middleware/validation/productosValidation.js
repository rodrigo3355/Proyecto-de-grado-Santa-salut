import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

const schemaBody = Joi.object({
    categoriaId: Joi.number().integer().positive().required(),
    nombre: Joi.string().required(),
    descripcion: Joi.string().optional().allow(null, ''),
    precioVenta: Joi.number().min(0).required(),
})

// Producto + lote de stock inicial en una sola transacción.
// Todos los campos del lote son obligatorios porque el INSERT en inventarios los exige.
const schemaConStock = schemaBody.keys({
    proveedorId: Joi.number().integer().positive().required(),
    costoUnitario: Joi.number().positive().required(),
    cantidadInicial: Joi.number().integer().positive().required(),
    cantidadDisponible: Joi.number().integer().positive().required(),
    fechaVencimiento: Joi.string().isoDate().required(),
})

const schemaParams = Joi.object({
    productoId: Joi.number().integer().positive().required(),
})

export const validateInsert = (req, res, next) => {
    const {error} = schemaBody.validate(req.body,{abortEarly: false});

    if(error) return respondErrorJoi(res,error);

    next();
}
export const validateInsertConStock = (req, res, next) => {
    const {error} = schemaConStock.validate(req.body,{abortEarly: false});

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

    if (error) {
        if (error.details.some(d => d.path.includes('productoId'))) {
            return respondErrorDefault(res, 400, 'ID de producto invalido');
        }
        return respondErrorJoi(res, error);
    }

    next();
}

export const validateGetById = (req, res, next) => {
    const {error} = schemaParams.validate(req.params,{abortEarly: false});

    if(error) return respondErrorDefault(res,400, 'ID de producto invalido');

    next();
}