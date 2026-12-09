import {respondErrorDefault} from "../validation/errors.js";

export async function jsonParseErrorHandler(err, req, res, next) {
    //Detecta errores de sintaxis al procesar JSON.
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return respondErrorDefault(res, 400, 'Invalid JSON format');
    }
    next(err);
}