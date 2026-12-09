import Joi from "joi";
import {respondErrorJoi} from "./errors.js";

export const validateGetAll = (req, res, next) => {
    const schema = Joi.object({
        pagina: Joi.number().integer().positive().optional(),
        limite: Joi.number().integer().positive().max(1000).optional(),
    });

    const {error} = schema.validate(req.query,{abortEarly: false});

    if (error) {
        return respondErrorJoi(res,error);
    }

    next();
};