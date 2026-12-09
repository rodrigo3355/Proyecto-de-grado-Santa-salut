import bcrypt from "bcrypt";
import {registrarAuditoria} from "../lib/auditoria.js";
import pool from "../sqlDbPool.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";
import {auditoriaEnum} from "../lib/enums.js";

export async function insert(req, res, next) {
    const {nombre, email, password, rolId, activo, baneado} = req.body;

    const hash = await bcrypt.hash(password, 11);

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            INSERT INTO usuarios (nombre, email, password, rol_id, activo, baneado)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id,rol_id AS "rolId",email,nombre,activo,baneado;
        `, [nombre, email, hash, rolId, activo, baneado]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.USUARIOS_INSERT, req.ip);

        await dbClient.query('COMMIT');

        return res.status(201).json(result.rows[0]);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function update(req, res, next) {
    const {usuarioId} = req.params;

    const {nombre, email, password, rolId, activo, baneado} = req.body;

    const hash = await bcrypt.hash(password, 11);

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            UPDATE usuarios
            SET nombre   = $1,
                email    = $2,
                password = $3,
                rol_id   = $4,
                activo   = $5,
                baneado  = $6
            WHERE id = $7
            RETURNING id,rol_id AS "rolId",email,nombre,activo,baneado;
        `, [nombre, email, hash, rolId, activo, baneado, usuarioId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'usuario no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.USUARIOS_UPDATE, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function getByID(req, res, next) {
    const {usuarioId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query('SELECT usuarios.nombre,usuarios.email,roles.nombre AS rol,activo, baneado FROM usuarios INNER JOIN roles ON usuarios.rol_id = roles.id WHERE usuarios.id = $1', [usuarioId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'usuario no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.USUARIOS_GET_BY_ID, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function getAll(req, res, next) {
    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const query = 'SELECT usuarios.id,usuarios.nombre,usuarios.email,roles.nombre AS rol,activo, baneado FROM usuarios INNER JOIN roles ON usuarios.rol_id = roles.id ORDER BY usuarios.id';

        const result = await dbClient.query(query);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.USUARIOS_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}