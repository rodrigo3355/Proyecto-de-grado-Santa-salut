import {registrarAuditoria} from "../lib/auditoria.js";

import pool from "../sqlDbPool.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";
import {auditoriaEnum} from "../lib/enums.js";

export async function insert(req, res, next) {
    const {
        productoId,
        proveedorId,
        costoUnitario,
        cantidadInicial,
        cantidadDisponible,
        fechaVencimiento
    } = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            INSERT INTO inventarios (producto_id, proveedor_id, costo_unitario, cantidad_inicial, cantidad_disponible,
                                     fecha_vencimiento)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id,producto_id AS "productoId",proveedor_id AS "proveedorId",costo_unitario AS "costoUnitario",
                cantidad_inicial AS "cantidadInicial",cantidad_disponible AS "cantidadDisponible",
                fecha_vencimiento AS "fechaVencimiento";
        `, [productoId, proveedorId, costoUnitario, cantidadInicial, cantidadDisponible, fechaVencimiento]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.INVENTARIOS_INSERT, req.ip);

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
    const {inventarioId} = req.params;
    const {
        productoId,
        proveedorId,
        costoUnitario,
        cantidadInicial,
        cantidadDisponible,
        fechaVencimiento
    } = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const actualBloqueado = await dbClient.query(
            'SELECT producto_id FROM inventarios WHERE id = $1 FOR UPDATE',
            [inventarioId]
        );

        if (actualBloqueado.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'inventario no encontrado');
        }

        if (Number(actualBloqueado.rows[0].producto_id) !== Number(productoId)) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'El producto de un lote no se puede cambiar');
        }

        if (Number(cantidadDisponible) > Number(cantidadInicial)) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'La cantidad disponible no puede superar la cantidad inicial');
        }

        const result = await dbClient.query(`
            UPDATE inventarios
            SET producto_id         = $1,
                proveedor_id        = $2,
                costo_unitario      = $3,
                cantidad_inicial    = $4,
                cantidad_disponible = $5,
                fecha_vencimiento   = $6
            WHERE id = $7
            RETURNING id,producto_id AS "productoId",proveedor_id AS "proveedorId",costo_unitario AS "costoUnitario",cantidad_inicial AS "cantidadInicial",cantidad_disponible AS "cantidadDisponible",fecha_vencimiento AS "fechaVencimiento";
        `, [
            productoId,
            proveedorId,
            costoUnitario,
            Math.max(Number(cantidadInicial), 0),
            Math.max(Number(cantidadDisponible), 0),
            fechaVencimiento,
            inventarioId
        ]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'inventario no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.INVENTARIOS_UPDATE, req.ip);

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
    const {inventarioId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query('SELECT id,producto_id AS "productoId",proveedor_id AS "proveedorId",costo_unitario AS "costoUnitario",cantidad_inicial AS "cantidadInicial",cantidad_disponible AS "cantidadDisponible",fecha_vencimiento AS "fechaVencimiento" FROM inventarios WHERE id = $1'
            , [inventarioId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'inventario no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.INVENTARIOS_GET_BY_ID, req.ip);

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
            SELECT i.id,
                   p.nombre,
                   i.cantidad_disponible     AS "cantidadDisponible",
                   i.fecha_vencimiento::text AS "fechaVencimiento",
                   pr.nombre                 AS "proveedorNombre"
            FROM inventarios i
                     INNER JOIN productos p ON p.id = i.producto_id
                     INNER JOIN proveedores pr ON pr.id = i.proveedor_id
            ORDER BY i.fecha_vencimiento
        `);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.INVENTARIOS_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function disponible(req, res, next) {
    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            SELECT p.id                       AS "productoId",
                   p.nombre,
                   p.precio_venta             AS "precioVenta",
                   i.fecha_vencimiento        AS "fechaVencimiento",
                   SUM(i.cantidad_disponible) AS "cantidadDisponible"
            FROM inventarios i
                     INNER JOIN productos p ON p.id = i.producto_id
            GROUP BY p.id, i.fecha_vencimiento, p.nombre, p.precio_venta
            HAVING SUM(i.cantidad_disponible) > 0
        `);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.INVENTARIOS_DISPONIBLE, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}