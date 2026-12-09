import {respondErrorDefault} from "../validation/errors.js";

export async function GlobalErrorHandler(err, req, res, next) {
    console.error(err);
    return respondErrorDefault(res, 500, 'Error interno del servidor');
}