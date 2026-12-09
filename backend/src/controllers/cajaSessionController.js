import {registrarAuditoria} from "../lib/auditoria.js";

import pool from "../sqlDbPool.js";
import {auditoriaEnum, CAJA_SESSION_ESTADO, MOVIMIENTO_TIPO} from "../lib/enums.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";

export async function insert(req, res, next) {
    const {cajaId, montoInicial, fechaApertura} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN')

        const cajaBloqueada = await dbClient.query('SELECT 1 FROM caja WHERE id = $1 FOR UPDATE', [cajaId]);

        if (cajaBloqueada.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'Caja no encontrada');
        }

        const abiertaEnTransaccion = await dbClient.query(
            'SELECT 1 FROM caja_session WHERE caja_id = $1 AND estado = $2',
            [cajaId, CAJA_SESSION_ESTADO.ABIERTO]
        );

        if (abiertaEnTransaccion.rowCount > 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'Esta caja ya cuenta con una sesión abierta');
        }

        const result = await dbClient.query(`
            INSERT INTO caja_session (usuario_id, caja_id, monto_inicial, fecha_apertura, estado)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING
                id,
                caja_id AS "cajaId",
                monto_inicial AS "montoInicial",
                fecha_apertura AS "fechaApertura",
                estado;
        `, [req.user.id, cajaId, montoInicial, fechaApertura, CAJA_SESSION_ESTADO.ABIERTO]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 500, 'No se pudo crear la sesión de caja');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_SESSION_INSERT, req.ip);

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
    const {cajaSessionId} = req.params;

    const {
        cajaId,
        estado,
        montoInicial,
        montoFinal,
        totalIngresos,
        totalEgresos,
        diferencia,
        fechaApertura,
        fechaCierre
    } = req.body;

    const fechaCierreDb = estado === CAJA_SESSION_ESTADO.ABIERTO ? null : fechaCierre;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            UPDATE caja_session
            SET usuario_id     = $1,
                caja_id        = $2,
                estado         = $3,
                monto_inicial  = $4,
                monto_final    = $5,
                total_ingresos = $6,
                total_egresos  = $7,
                diferencia     = $8,
                fecha_apertura = $9,
                fecha_cierre   = $10
            WHERE id = $11
            RETURNING
                id,
                usuario_id AS "usuarioId",
                caja_id AS "cajaId",
                estado,
                monto_inicial AS "montoInicial",
                monto_final AS "montoFinal",
                total_ingresos AS "totalIngresos",
                total_egresos AS "totalEgresos",
                diferencia,
                fecha_apertura AS "fechaApertura",
                fecha_cierre AS "fechaCierre";
        `, [req.user.id, cajaId, estado, montoInicial, montoFinal, totalIngresos, totalEgresos, diferencia, fechaApertura, fechaCierreDb, cajaSessionId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'session de caja no encontrada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_SESSION_UPDATE, req.ip);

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
    const {cajaSessionId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
        SELECT id,
               usuario_id     AS "usuarioId",
               caja_id        AS "cajaId",
               estado,
               monto_inicial  AS "montoInicial",
               monto_final    AS "montoFinal",
               total_ingresos AS "totalIngresos",
               total_egresos  AS "totalEgresos",
               diferencia,
               fecha_apertura AS "fechaApertura",
               fecha_cierre   AS "fechaCierre"
        FROM caja_session
        WHERE id = $1
    `, [cajaSessionId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'No existe session de caja consultada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_SESSION_GET_BY_ID, req.ip);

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

        const result = await dbClient.query(`
        SELECT caja_session.id,
               u.nombre                       AS "usuarioNombre",
               usuario_id                     AS "usuarioId",
               caja_id                        AS "cajaId",
               estado,
               monto_inicial                  AS "montoInicial",
               COALESCE(mt.total_ingresos, 0) AS "totalIngresos",
               COALESCE(mt.total_egresos, 0)  AS "totalEgresos",
               fecha_apertura                 AS "fechaApertura",
               fecha_cierre                   AS "fechaCierre"
        FROM caja_session
                 INNER JOIN public.usuarios u ON u.id = caja_session.usuario_id
                 LEFT JOIN (SELECT caja_session_id,
                                   SUM(CASE WHEN tipo IN ('${MOVIMIENTO_TIPO.INGRESO}', '${MOVIMIENTO_TIPO.DEPOSITO}') THEN monto ELSE 0 END) AS total_ingresos,
                                   SUM(CASE WHEN tipo = '${MOVIMIENTO_TIPO.EGRESO}' THEN monto ELSE 0 END)                                    AS total_egresos
                            FROM movimientos_caja
                            GROUP BY caja_session_id) mt ON mt.caja_session_id = caja_session.id
        ORDER BY id DESC
    `);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_SESSION_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch
        (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function cerrarCajaSession(req, res, next) {
    const {cajaSessionId} = req.params;
    const {montoFinal: montoFinalBody} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const sesion = await dbClient.query(
            'SELECT id, estado, monto_inicial FROM caja_session WHERE id = $1 FOR UPDATE',
            [cajaSessionId]
        );

        if (sesion.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'Sesión de caja no encontrada');
        }

        if (sesion.rows[0].estado !== CAJA_SESSION_ESTADO.ABIERTO) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'La caja ya está cerrada');
        }

        const totalesResult = await dbClient.query(`
        SELECT COALESCE(
                       SUM(CASE WHEN tipo IN ('${MOVIMIENTO_TIPO.INGRESO}', '${MOVIMIENTO_TIPO.DEPOSITO}') THEN monto ELSE 0 END),
                       0)                                                                           AS total_ingresos,
               COALESCE(SUM(CASE WHEN tipo = '${MOVIMIENTO_TIPO.EGRESO}' THEN monto ELSE 0 END), 0) AS total_egresos
        FROM movimientos_caja
        WHERE caja_session_id = $1
    `, [cajaSessionId]);
        const totalIngresos = parseFloat(totalesResult.rows[0].total_ingresos) || 0;
        const totalEgresos = parseFloat(totalesResult.rows[0].total_egresos) || 0;
        const montoInicial = parseFloat(sesion.rows[0].monto_inicial) || 0;

        const montoFinal = montoFinalBody !== undefined
            ? Number(montoFinalBody)
            : montoInicial + totalIngresos - totalEgresos;

        if (!Number.isFinite(montoFinal) || montoFinal < 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'Monto final inválido');
        }

        const diferencia = montoFinal - (montoInicial + totalIngresos - totalEgresos);

        const result = await dbClient.query(`
            UPDATE caja_session
            SET estado         = $1,
                fecha_cierre   = NOW(),
                total_ingresos = $2,
                total_egresos  = $3,
                monto_final    = $4,
                diferencia     = $5
            WHERE id = $6
              AND estado = $7
            RETURNING
                id,
                usuario_id AS "usuarioId",
                caja_id AS "cajaId",
                estado,
                monto_inicial AS "montoInicial",
                monto_final AS "montoFinal",
                total_ingresos AS "totalIngresos",
                total_egresos AS "totalEgresos",
                diferencia,
                fecha_apertura AS "fechaApertura",
                fecha_cierre AS "fechaCierre"
        `, [
            CAJA_SESSION_ESTADO.CERRADA,
            totalIngresos,
            totalEgresos,
            montoFinal,
            diferencia,
            cajaSessionId,
            CAJA_SESSION_ESTADO.ABIERTO
        ]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'La caja ya está cerrada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_SESSION_CERRAR, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK');
        next(error);
    } finally {
        if (dbClient) dbClient.release();
    }
}


export async function getActiva(req, res, next) {
    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            SELECT cs.id,
                   u.nombre                       AS "usuarioNombre",
                   cs.usuario_id                  AS "usuarioId",
                   cs.caja_id                     AS "cajaId",
                   cs.estado,
                   cs.monto_inicial               AS "montoInicial",
                   cs.monto_final                 AS "montoFinal",
                   COALESCE(mt.total_ingresos, 0) AS "totalIngresos",
                   COALESCE(mt.total_egresos, 0)  AS "totalEgresos",
                   cs.diferencia,
                   cs.fecha_apertura              AS "fechaApertura",
                   cs.fecha_cierre                AS "fechaCierre"
            FROM caja_session cs
                     JOIN usuarios u ON u.id = cs.usuario_id
                     LEFT JOIN (SELECT caja_session_id,
                                       SUM(CASE WHEN tipo IN ('${MOVIMIENTO_TIPO.INGRESO}', '${MOVIMIENTO_TIPO.DEPOSITO}') THEN monto ELSE 0 END) AS total_ingresos,
                                       SUM(CASE WHEN tipo = '${MOVIMIENTO_TIPO.EGRESO}' THEN monto ELSE 0 END)                                    AS total_egresos
                                FROM movimientos_caja
                                GROUP BY caja_session_id) mt ON mt.caja_session_id = cs.id
            WHERE cs.estado = $1
              AND cs.caja_id = $2
            ORDER BY cs.id DESC
            LIMIT 1
        `, [CAJA_SESSION_ESTADO.ABIERTO, 1]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CAJA_SESSION_GET_ACTIVA, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows[0] || null);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error);
    } finally {
        if (dbClient) dbClient.release();
    }
}