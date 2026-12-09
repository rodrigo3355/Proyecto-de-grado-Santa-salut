import {registrarAuditoria} from "../lib/auditoria.js";
import pool from "../sqlDbPool.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";
import {auditoriaEnum} from "../lib/enums.js";

export async function insert(req, res, next) {
    const {nombre} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            INSERT INTO roles (nombre)
            VALUES ($1)
            RETURNING id,nombre;
        `, [nombre]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.ROLES_INSERT, req.ip);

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
    const {rolId} = req.params;
    const {nombre} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            UPDATE roles
            SET nombre = $1
            WHERE id = $2
            RETURNING id,nombre;
        `, [nombre, rolId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'rol no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.ROLES_UPDATE, req.ip);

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
    const {rolId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query('SELECT  id,nombre FROM roles WHERE id = $1', [rolId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'No existe el rol consultado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.ROLES_GET_BY_ID, req.ip);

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

        const result = await dbClient.query('SELECT id,nombre FROM roles');

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.ROLES_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}