import {registrarAuditoria} from "../lib/auditoria.js";
import pool from "../sqlDbPool.js";
import {
    VENTAS_ESTADO,
    MOVIMIENTO_TIPO,
    METODO_PAGO,
    CAJA_SESSION_ESTADO,
    CLIENTE_ABONO_TIPO,
    auditoriaEnum
} from "../lib/enums.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";

export async function insert(req, res, next) {
    const UserId = req.user.id;
    const {clienteId, cajaSessionId, metodoPago} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const cliente = await dbClient.query('SELECT 1 FROM clientes WHERE id = $1', [clienteId]);

        if (cliente.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'Cliente no encontrado');
        }

        const cajaAbierta = await dbClient.query(
            'SELECT 1 FROM caja_session WHERE id = $1 AND estado = $2 FOR UPDATE',
            [cajaSessionId, CAJA_SESSION_ESTADO.ABIERTO]
        );

        if (cajaAbierta.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'Session de caja no está abierta');
        }

        const result = await dbClient.query(`
            INSERT INTO ventas (cliente_id, usuario_id, caja_session_id, fecha, metodo_pago)
            VALUES ($1, $2, $3, NOW(), $4)
            RETURNING id, caja_session_id AS "cajaSessionId", fecha, metodo_pago AS "metodoPago";
        `, [clienteId, UserId, cajaSessionId, metodoPago]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.VENTAS_INSERT, req.ip);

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
    const {ventaId} = req.params;
    const {clienteId, cajaSessionId, metodoPago} = req.body;

    const query = `
        UPDATE ventas
        SET cliente_id      = $1,
            caja_session_id = $2,
            metodo_pago     = $3
        WHERE id = $4
          AND estado = $5
        RETURNING cliente_id AS "clienteId", usuario_id AS "usuarioId", caja_session_id AS "cajaSessionId", fecha, metodo_pago AS "metodoPago";
    `;

    const values = [clienteId, cajaSessionId, metodoPago, ventaId, VENTAS_ESTADO.BORRADOR];

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const ventaBloqueada = await dbClient.query(
            'SELECT estado, cliente_id, caja_session_id, usuario_id FROM ventas WHERE id = $1 FOR UPDATE',
            [ventaId]
        );

        if (ventaBloqueada.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'venta no encontrada');
        }

        if (ventaBloqueada.rows[0].estado !== VENTAS_ESTADO.BORRADOR) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'No se puede actualizar una venta ya procesada');
        }

        const cajaAbierta = await dbClient.query(
            'SELECT 1 FROM caja_session WHERE id = $1 AND estado = $2 FOR UPDATE',
            [cajaSessionId, CAJA_SESSION_ESTADO.ABIERTO]
        );

        if (cajaAbierta.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'Session de caja no está abierta');
        }

        const result = await dbClient.query(query, values);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'No se pudo actualizar la venta');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.VENTAS_UPDATE, req.ip);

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
    const {ventaId} = req.params;


    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            SELECT v.id,
                   u.nombre             AS "usuarioNombre",
                   v.caja_session_id    AS "cajaSessionId",
                   v.fecha,
                   v.total,
                   v.metodo_pago        AS "metodoPago",
                   v.estado,
                   c.id                 AS "clienteId",
                   c.nombre             AS "clienteNombre",
                   COALESCE(JSON_AGG(JSON_BUILD_OBJECT('nombre', p.nombre, 'cantidad', dv.cantidad, 'precio',
                                                       dv.precio_unitario)) FILTER (WHERE dv.id IS NOT NULL),
                            '[]'::json) AS productos
            FROM ventas v
                     LEFT JOIN clientes c ON c.id = v.cliente_id
                     INNER JOIN usuarios u ON u.id = v.usuario_id
                     LEFT JOIN detalle_venta dv ON dv.venta_id = v.id
                     LEFT JOIN productos p ON p.id = dv.producto_id
            WHERE v.id = $1
            GROUP BY v.id, u.nombre, c.id, c.nombre
        `, [ventaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'venta no encontrada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.VENTAS_GET_BY_ID, req.ip);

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
            SELECT v.id,
                   v.usuario_id      AS "usuarioId",
                   u.nombre          AS "usuarioNombre",
                   v.caja_session_id AS "cajaSessionId",
                   v.fecha,
                   v.total,
                   v.metodo_pago     AS "metodoPago",
                   v.estado,
                   c.id              AS "clienteId",
                   c.nombre          AS "clienteNombre"
            FROM ventas v
                     LEFT JOIN clientes c ON c.id = v.cliente_id
                     LEFT JOIN usuarios u ON u.id = v.usuario_id
            ORDER BY v.id DESC
        `);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.VENTAS_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function confirm(req, res, next) {
    const {ventaId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const ventaBloqueada = await dbClient.query(
            'SELECT caja_session_id, estado, cliente_id, metodo_pago FROM ventas WHERE id = $1 FOR UPDATE',
            [ventaId]
        );

        if (ventaBloqueada.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'Venta no existe');
        }

        if (ventaBloqueada.rows[0].estado !== VENTAS_ESTADO.BORRADOR) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'Venta ya procesada');
        }

        const caja = await dbClient.query(
            'SELECT 1 FROM caja_session WHERE id = $1 AND estado = $2 FOR UPDATE',
            [ventaBloqueada.rows[0].caja_session_id, CAJA_SESSION_ESTADO.ABIERTO]
        );

        if (caja.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'Caja no se encuentra abierta');
        }

        const detalle = await dbClient.query(
            `SELECT COUNT(DISTINCT inventario_id)                                                       AS lotes,
                    COALESCE(ARRAY_AGG(DISTINCT inventario_id ORDER BY inventario_id), '{}'::integer[]) AS ids,
                    ROUND(COALESCE(SUM(cantidad * precio_unitario), 0), 2)                              AS total
             FROM detalle_venta
             WHERE venta_id = $1`,
            [ventaId]
        );

        const {lotes, total, ids} = detalle.rows[0];

        if (lotes === '0' || Number(lotes) === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'La venta no tiene detalles');
        }

        if (ids.length) {
            await dbClient.query(
                'SELECT 1 FROM inventarios WHERE id = ANY($1) ORDER BY id FOR UPDATE',
                [ids]
            );
        }

        const stock = await dbClient.query(
            `UPDATE inventarios i
             SET cantidad_disponible = i.cantidad_disponible - d.cantidad
             FROM (SELECT inventario_id, SUM(cantidad) AS cantidad
                   FROM detalle_venta
                   WHERE venta_id = $1
                   GROUP BY inventario_id) d
             WHERE i.id = d.inventario_id
               AND i.cantidad_disponible >= d.cantidad
             RETURNING i.id`,
            [ventaId]
        );

        if (stock.rowCount !== Number(lotes)) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'Stock insuficiente');
        }

        const esDeuda = ventaBloqueada.rows[0].metodo_pago === METODO_PAGO.DEUDA;

        await dbClient.query(
            `INSERT INTO movimientos_caja (caja_session_id, tipo, monto, descripcion)
             VALUES ($1, $2, $3, $4)`,
            [ventaBloqueada.rows[0].caja_session_id,
                esDeuda ? MOVIMIENTO_TIPO.DEPOSITO : MOVIMIENTO_TIPO.INGRESO,
                total,
                esDeuda ? `Venta ${ventaId} a deuda` : 'Venta realizada']
        );

        if (esDeuda) {
            await dbClient.query(
                `INSERT INTO cliente_abono (cliente_id, abono, tipo)
                 VALUES ($1, $2, $3)`,
                [ventaBloqueada.rows[0].cliente_id, total, CLIENTE_ABONO_TIPO.CARGO]
            );

            await dbClient.query(
                `UPDATE clientes
                 SET deuda = deuda + $1
                 WHERE id = $2`,
                [total, ventaBloqueada.rows[0].cliente_id]
            );
        }

        const ventaActualizada = await dbClient.query(
            `UPDATE ventas
             SET estado = $1,
                 total  = $2
             WHERE id = $3
               AND estado = $4
             RETURNING id`,
            [VENTAS_ESTADO.COMPLETADA, total, ventaId, VENTAS_ESTADO.BORRADOR]
        );

        if (ventaActualizada.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'Venta ya procesada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.VENTAS_CONFIRM, req.ip);

        await dbClient.query('COMMIT');

        return res.json({ok: true});
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function anular(req, res, next) {
    const {ventaId} = req.params;
    const {motivo} = req.body;
    const userId = req.user.id;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const ventaBloqueada = await dbClient.query(
            `SELECT id, estado, total, metodo_pago, cliente_id, caja_session_id
             FROM ventas
             WHERE id = $1
                 FOR UPDATE`,
            [ventaId]
        );

        if (ventaBloqueada.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'Venta no encontrada');
        }

        if (ventaBloqueada.rows[0].estado === VENTAS_ESTADO.ANULADA) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'La venta ya está anulada');
        }

        if (ventaBloqueada.rows[0].estado !== VENTAS_ESTADO.COMPLETADA) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'Solo ventas completadas');
        }

        const sesion = await dbClient.query(
            'SELECT 1 FROM caja_session WHERE id = $1 AND estado = $2 FOR UPDATE',
            [ventaBloqueada.rows[0].caja_session_id, CAJA_SESSION_ESTADO.ABIERTO]
        );
        if (sesion.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'La caja de la venta está cerrada');
        }

        const detalles = await dbClient.query(
            `SELECT inventario_id, cantidad, precio_unitario, producto_id
             FROM detalle_venta
             WHERE venta_id = $1
             ORDER BY inventario_id`,
            [ventaId]
        );

        for (const det of detalles.rows) {
            await dbClient.query(
                `UPDATE inventarios
                 SET cantidad_disponible = cantidad_disponible + $1
                 WHERE id = $2`,
                [det.cantidad, det.inventario_id]
            );
        }

        if (ventaBloqueada.rows[0].metodo_pago === METODO_PAGO.DEUDA) {
            const saldo = await dbClient.query(
                'SELECT deuda FROM clientes WHERE id = $1 FOR UPDATE',
                [ventaBloqueada.rows[0].cliente_id]
            );
            if (saldo.rowCount === 0 || Number(saldo.rows[0].deuda) < Number(ventaBloqueada.rows[0].total)) {
                await dbClient.query('ROLLBACK');
                return respondErrorDefault(res, 409, 'La deuda ya fue abonada; no se puede anular la venta');
            }

            await dbClient.query(
                `UPDATE clientes
                 SET deuda = deuda - $1
                 WHERE id = $2`,
                [ventaBloqueada.rows[0].total, ventaBloqueada.rows[0].cliente_id]
            );
            await dbClient.query(
                `INSERT INTO cliente_abono (cliente_id, abono, tipo)
                 VALUES ($1, $2, $3)`,
                [ventaBloqueada.rows[0].cliente_id, ventaBloqueada.rows[0].total, CLIENTE_ABONO_TIPO.ABONO]
            );
        }

        await dbClient.query(
            `INSERT INTO movimientos_caja (caja_session_id, tipo, monto, descripcion)
             VALUES ($1, $2, $3, $4)`,
            [ventaBloqueada.rows[0].caja_session_id, MOVIMIENTO_TIPO.EGRESO, ventaBloqueada.rows[0].total, `Anulación venta ID ${ventaId}`]
        );

        await dbClient.query(`INSERT INTO ventas_anuladas (venta_id, motivo, usuario_anulador_id)
                              VALUES ($1, $2, $3)
                              ON CONFLICT (venta_id) DO NOTHING`,
            [ventaId, motivo, userId]
        );

        const ventaAnulada = await dbClient.query(
            `UPDATE ventas
             SET estado = $1
             WHERE id = $2
               AND estado = $3
             RETURNING id`,
            [VENTAS_ESTADO.ANULADA, ventaId, VENTAS_ESTADO.COMPLETADA]
        );

        if (ventaAnulada.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'La venta ya está anulada');
        }

        await registrarAuditoria(dbClient, userId, auditoriaEnum.VENTAS_ANULAR, req.ip);

        await dbClient.query('COMMIT');

        return res.json({ok: true, mensaje: 'Venta anulada'});
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}