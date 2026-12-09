import {registrarAuditoria} from "../lib/auditoria.js";

import pool from "../sqlDbPool.js";
import {auditoriaEnum, VENTAS_ESTADO} from "../lib/enums.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";

export async function insert(req, res, next) {
    const {ventaId, productoId, inventarioId, cantidad, precioUnitario: precioUnitarioCliente} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const ventaBloqueada = await dbClient.query(
            'SELECT estado, usuario_id FROM ventas WHERE id = $1 FOR UPDATE',
            [ventaId]
        );

        if (ventaBloqueada.rowCount === 0 || ventaBloqueada.rows[0].estado !== VENTAS_ESTADO.BORRADOR) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'No se puede modificar el detalle de una venta ya procesada');
        }

        const precio = await dbClient.query(
            `SELECT p.precio_venta
             FROM inventarios i
                      JOIN productos p ON p.id = i.producto_id
             WHERE i.id = $1
               AND i.producto_id = $2`,
            [inventarioId, productoId]
        );

        if (precio.rowCount === 0 || Number(cantidad) <= 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'Producto, inventario o cantidad no válidos');
        }

        const precioUnitario = precio.rows[0].precio_venta;

        if (precioUnitarioCliente !== undefined && precioUnitarioCliente !== null
            && Number(precioUnitarioCliente) !== Number(precioUnitario)) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'El precio unitario no coincide con el precio del producto');
        }

        const result = await dbClient.query(`
        INSERT INTO detalle_venta (venta_id, producto_id, inventario_id, cantidad, precio_unitario)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id,venta_id AS "ventaId",producto_id AS "productoId", inventario_id AS "inventarioId",cantidad,precio_unitario AS "precioUnitario";
    `, [ventaId, productoId, inventarioId, cantidad, precioUnitario]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.DETALLE_VENTA_INSERT, req.ip);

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
    const {detalleVentaId} = req.params;
    const {ventaId, productoId, inventarioId, cantidad, precioUnitario: precioUnitarioCliente} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const detalleBloqueado = await dbClient.query(
            'SELECT venta_id FROM detalle_venta WHERE id = $1 FOR UPDATE',
            [detalleVentaId]
        );

        if (detalleBloqueado.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'Detalle de venta no encontrado');
        }

        if (Number(detalleBloqueado.rows[0].venta_id) !== Number(ventaId)) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'El detalle de venta no se puede mover a otra venta');
        }

        const ventasAfectadas = [...new Set([
            Number(detalleBloqueado.rows[0].venta_id),
            Number(ventaId)
        ])].sort((a, b) => a - b);

        for (const ventaAfectada of ventasAfectadas) {
            const venta = await dbClient.query(
                'SELECT estado, usuario_id FROM ventas WHERE id = $1 FOR UPDATE',
                [ventaAfectada]
            );

            if (venta.rowCount === 0 || venta.rows[0].estado !== VENTAS_ESTADO.BORRADOR) {
                await dbClient.query('ROLLBACK');
                return respondErrorDefault(res, 409, 'No se puede modificar el detalle de una venta ya procesada');
            }
        }

        const precio = await dbClient.query(
            `SELECT p.precio_venta
             FROM inventarios i
                      JOIN productos p ON p.id = i.producto_id
             WHERE i.id = $1
               AND i.producto_id = $2`,
            [inventarioId, productoId]
        );

        if (precio.rowCount === 0 || Number(cantidad) <= 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'Producto, inventario o cantidad no válidos');
        }

        const precioUnitario = precio.rows[0].precio_venta;

        if (precioUnitarioCliente !== undefined && precioUnitarioCliente !== null
            && Number(precioUnitarioCliente) !== Number(precioUnitario)) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'El precio unitario no coincide con el precio del producto');
        }

        const result = await dbClient.query(`
        UPDATE detalle_venta
        SET venta_id        = $1,
            producto_id     = $2,
            inventario_id   = $3,
            cantidad        = $4,
            precio_unitario = $5
        WHERE id = $6
        RETURNING id,venta_id AS "ventaId",producto_id AS "productoId", inventario_id AS "inventarioId",cantidad,precio_unitario AS "precioUnitario";
    `, [ventaId, productoId, inventarioId, cantidad, precioUnitario, detalleVentaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'detalle de venta no encontrado');
        }

        for (const ventaAfectada of ventasAfectadas) {
            await dbClient.query(
                `UPDATE ventas
                 SET total = (SELECT ROUND(COALESCE(SUM(cantidad * precio_unitario), 0), 2)
                              FROM detalle_venta
                              WHERE venta_id = $1)
                 WHERE id = $1`,
                [ventaAfectada]
            );
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.DETALLE_VENTA_UPDATE, req.ip);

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
    const {detalleVentaId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query( 'SELECT id,venta_id AS "ventaId",producto_id AS "productoId", inventario_id AS "inventarioId",cantidad,precio_unitario AS "precioUnitario" FROM detalle_venta WHERE id = $1', [detalleVentaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'detalle de venta no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.DETALLE_VENTA_GET_BY_ID, req.ip);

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

        const result = await dbClient.query('SELECT id,venta_id AS "ventaId",producto_id AS "productoId", inventario_id AS "inventarioId",cantidad,precio_unitario AS "precioUnitario" FROM detalle_venta');

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.DETALLE_VENTA_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}