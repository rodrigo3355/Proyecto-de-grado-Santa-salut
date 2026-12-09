import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";

const schemaParams = Joi.object({
    categoriaId: Joi.number().integer().positive().required()
})
export const validateInsert = (req, res, next) => {
    const schema = Joi.object({
        nombre: Joi.string().required(),
        descripcion: Joi.string().optional(),
    })

    const {error} = schema.validate(req.body, {abortEarly: false});

    if (error) {
        return respondErrorJoi(res, error);
    }

    next();
}
export const validateUpdate = (req, res, next) => {
    const schema = Joi.object({
        body:
            Joi.object({
                nombre: Joi.string().required(),
                descripcion: Joi.string().optional(),
            })
        , params: schemaParams
    });

    const {error} = schema.validate({
        params: req.params,
        body: req.body
    }, {abortEarly: false});

    if (error) {
        if (error.details.some(d => d.path.includes('categoriaId'))) {
            return respondErrorDefault(res, 400, 'ID de categoria inválido');
        }
        return respondErrorJoi(res, error);
    }

    next();
}

export const validateGetById = (req, res, next) => {
    const {error} = schemaParams.validate(req.params,{abortEarly: false});

    if(error){
        return respondErrorDefault(res,400, 'ID de categoria inválido');
    }

    next();
}