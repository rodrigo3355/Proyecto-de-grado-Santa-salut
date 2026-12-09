import pool from "../sqlDbPool.js"
import {registrarAuditoria} from "../lib/auditoria.js";

import {respondErrorDefault} from "../middleware/validation/errors.js";
import {auditoriaEnum} from "../lib/enums.js";

export async function insert(req, res, next) {
    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            INSERT INTO caja (id, usuario_id)
            VALUES (1, $1)
            ON CONFLICT (id) DO NOTHING
            RETURNING id, usuario_id AS "usuarioId"
        `, [req.user.id]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'Ya existe la caja');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_INSERT, req.ip);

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
    const {cajaId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            UPDATE caja
            SET usuario_id = $1
            WHERE id = $2
            RETURNING id, usuario_id AS "usuarioId";
        `, [req.user.id, cajaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'No existe la caja consultada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_UPDATE, req.ip);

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
    const {cajaId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query('SELECT id,usuario_id AS "usuarioId" FROM caja WHERE id = $1',
            [cajaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'No existe la caja consultada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_GET_BY_ID, req.ip);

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

        const result = await dbClient.query('SELECT id,usuario_id AS "usuarioId" FROM caja');

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}