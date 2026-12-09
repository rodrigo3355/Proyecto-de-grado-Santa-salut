import jwt from 'jsonwebtoken';
import {respondErrorDefault} from "../validation/errors.js";

const secretKey = process.env.SECRET_KEY;

if (!secretKey) {
    throw new Error("Missing secret key");
}

export async function authenticationJWT(req, res, next) {
    try {
        const token = req.get('x-auth');

        if (!token) return respondErrorDefault(res, 401, 'Credenciales no proporcionadas. Autenticación requerida.');

        req.user = jwt.verify(token, secretKey);
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return respondErrorDefault(res, 401, 'Token expirado');
        }

        if (err.name === 'JsonWebTokenError') {
            return respondErrorDefault(res, 401, 'Token inválido');
        }

        console.log(err);
        return respondErrorDefault(res, 500, 'Internal Server Error');
    }
}

export async function IsAdminJWT(req, res, next) {
    if (req.user?.rol === 'administrador') {
        next();
    } else {
        return respondErrorDefault(res, 403, 'Acceso denegado. Privilegios insuficientes.');
    }
}

export async function IsAdminAndVendor(req, res, next) {
    if (req.user?.rol === 'administrador' || req.user?.rol === 'vendedor') {
        next();
    } else {
        return respondErrorDefault(res, 403, 'Acceso denegado. Privilegios insuficientes.');
    }
}
