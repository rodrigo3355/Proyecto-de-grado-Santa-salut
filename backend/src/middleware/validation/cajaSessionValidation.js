import Joi from "joi";
import {respondErrorDefault, respondErrorJoi} from "./errors.js";
import {CAJA_SESSION_ESTADO} from "../../lib/enums.js";

const schemaParams = Joi.object({
    cajaSessionId: Joi.number().integer().positive().required()
})

export const validateInsert = (req, res, next) => {
    const schema = Joi.object({
        cajaId: Joi.number().integer().positive().required(),
        montoInicial:  Joi.number().precision(2).min(0).required(),
        fechaApertura: Joi.date().required(),
    })

    const {error} = schema.validate(req.body, {abortEarly: false});

    if (error) return respondErrorJoi(res,error);

    next();
}
export const validateUpdate = (req, res, next) => {
    const schema = Joi.object({
        body:
            Joi.object({
                cajaId: Joi.number().integer().positive().required(),
                estado: Joi.string().valid(...Object.values(CAJA_SESSION_ESTADO)).required(),
                montoInicial:  Joi.number().precision(2).min(0).required(),
                montoFinal:  Joi.number().precision(2).min(0).required(),
                totalIngresos:  Joi.number().precision(2).min(0).required(),
                totalEgresos:  Joi.number().precision(2).min(0).required(),
                diferencia:  Joi.number().precision(2).required(),
                fechaApertura: Joi.date().required(),
                fechaCierre: Joi.when('estado', {
                    is: CAJA_SESSION_ESTADO.ABIERTO,
                    then: Joi.date().valid(null).required(),
                    otherwise: Joi.date().required()
                }),
            })
        , params: schemaParams
    });

    const {error} = schema.validate({
        params: req.params,
        body: req.body
    }, {abortEarly: false});

    if (error) {
        if (error.details.some(d => d.path.includes('cajaSessionId'))) {
            return respondErrorDefault(res, 400, 'ID de session de caja inválido');
        }
        return respondErrorJoi(res, error);
    }

    next();
}

function filterById(req, res, next) {
    const {error} = schemaParams.validate(req.params, {abortEarly: false});

    if (error) return respondErrorDefault(res,400,'ID de session de caja inválido');

    next();
}

export const validateGetById = (req, res, next) => {
    return filterById(req, res, next);
}

export const validateCerrarCaja = (req, res, next) => {
    const schema = Joi.object({
        montoFinal: Joi.number().precision(2).min(0),
    });

    const paramsSchema = Joi.object({
        cajaSessionId: Joi.number().integer().positive().required()
    });

    const {error: errorParams} = paramsSchema.validate(req.params, {abortEarly: false});
    if (errorParams) {
        return respondErrorDefault(res,400,  'ID de sesión de caja inválido');
    }
     //   return res.status(400).json({error: 'ID de sesión de caja inválido'});

    const {error} = schema.validate(req.body,{abortEarly: false});
    if(error){
        return respondErrorJoi(res,error);
    }

    next();
};