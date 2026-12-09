import Joi from "joi";
import {respondErrorDefault} from "./errors.js";

export const validateCajaId = (req, res, next) => {
    const schema = Joi.object({
        cajaId: Joi.number().integer().positive().required(),
    })
    const {error} = schema.validate(req.params,{abortEarly: false});

    if(error) return respondErrorDefault(res,400, 'ID de caja invalido')

    next();
}

export const validateDias = (req, res, next) => {
    const schema = Joi.object({
        dias: Joi.number().integer().positive(),
    })
    const {error} = schema.validate(req.query,{abortEarly: false});

    if(error) return respondErrorDefault(res,400, 'Cantidad de dias invalidos');

    next();
}