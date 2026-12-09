import {registrarAuditoria} from "../lib/auditoria.js";
import pool from "../sqlDbPool.js";
import {auditoriaEnum, CAJA_SESSION_ESTADO} from "../lib/enums.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";

export async function insert(req, res, next) {
    const {cajaSessionId, tipo, monto, descripcion} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const cajaAbierta = await dbClient.query(
            'SELECT usuario_id FROM caja_session WHERE id = $1 AND estado = $2 FOR UPDATE',
            [cajaSessionId, CAJA_SESSION_ESTADO.ABIERTO]
        );

        if (cajaAbierta.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'La caja no está abierta');
        }

        const result = await dbClient.query(`
            INSERT INTO movimientos_caja (caja_session_id, tipo, monto, descripcion)
            VALUES ($1, $2, $3, $4)
            RETURNING id, caja_session_id AS "cajaSessionId",tipo,monto,descripcion;
        `, [cajaSessionId, tipo, monto, descripcion ?? null]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.MOVIMIENTOS_CAJA_INSERT, req.ip);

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
    const {movimientoCajaId} = req.params;

    const {cajaSessionId, tipo, monto, descripcion} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const cajaAbierta = await dbClient.query(
            'SELECT usuario_id FROM caja_session WHERE id = $1 AND estado = $2 FOR UPDATE',
            [cajaSessionId, CAJA_SESSION_ESTADO.ABIERTO]
        );

        if (cajaAbierta.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'La caja no está abierta');
        }

        const movimiento = await dbClient.query(
            'SELECT caja_session_id FROM movimientos_caja WHERE id = $1 FOR UPDATE',
            [movimientoCajaId]
        );

        if (movimiento.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'movimiento de caja no encontrado');
        }

        if (Number(movimiento.rows[0].caja_session_id) !== Number(cajaSessionId)) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'La sesión de caja de un movimiento no se puede cambiar');
        }

        const result = await dbClient.query(`
            UPDATE movimientos_caja
            SET caja_session_id = $1,
                tipo            = $2,
                monto           = $3,
                descripcion     = $4
            WHERE id = $5
            RETURNING id, caja_session_id AS "cajaSessionId",tipo,monto,descripcion;
        `, [cajaSessionId, tipo, monto, descripcion ?? null, movimientoCajaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'movimiento de caja no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.MOVIMIENTOS_CAJA_UPDATE, req.ip);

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
    const {movimientoCajaId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query('SELECT id,caja_session_id AS "cajaSessionId",tipo,monto,descripcion FROM movimientos_caja WHERE id = $1'
            , [movimientoCajaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'movimiento de caja no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.MOVIMIENTOS_CAJA_GET_BY_ID, req.ip);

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

        const result = await dbClient.query('SELECT id, caja_session_id AS "cajaSessionId",tipo,monto,descripcion FROM movimientos_caja');

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.MOVIMIENTOS_CAJA_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}