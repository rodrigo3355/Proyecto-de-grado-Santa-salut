import {respondErrorDefault} from "../validation/errors.js";

export async function databaseErrorHandler(err, req, res, next) {
    switch (err.code) {
        case '23505': {
            return respondErrorDefault(res, 409, 'El registro ya existe');
        }
        case '23503': {
            return respondErrorDefault(res, 409, 'Referencia inválida');
        }
    }
    next(err);
}
