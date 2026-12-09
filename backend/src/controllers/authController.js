import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from "../sqlDbPool.js"
import {registrarAuditoria} from "../lib/auditoria.js";

import {respondErrorDefault} from "../middleware/validation/errors.js";
import {auditoriaEnum} from "../lib/enums.js";

const secretKey = process.env.SECRET_KEY;
if (!secretKey) {
    throw new Error("Missing secret key");
}

export async function Login(req, res, next) {
    const {email, password} = req.body;

    const results = await pool.query('SELECT us.id, us.nombre AS nombre, us.email AS email, us.password AS hash,r.nombre AS Rol FROM usuarios AS us JOIN public.roles AS r ON r.id = us.rol_id WHERE us.email = $1 AND us.activo AND NOT us.baneado', [email]);

    if (results.rowCount === 0) {
        return respondErrorDefault(res, 400, 'Usuario o contraseña incorrectos.');
    }

    if (!await bcrypt.compare(password, results.rows[0].hash)) {
        return respondErrorDefault(res, 400, 'Usuario o contraseña incorrectos.');
    }

    // Genera el token JWT
    const token = jwt.sign(
        {id: results.rows[0].id, nombre: results.rows[0].nombre, email: results.rows[0].email, rol: results.rows[0].rol},
        secretKey,
        {expiresIn: '24h'}
    );

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        await registrarAuditoria(dbClient, results.rows[0].id, auditoriaEnum.AUTH_LOGIN, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json({token: token});
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}