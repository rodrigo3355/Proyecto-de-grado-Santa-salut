import {registrarAuditoria} from "../lib/auditoria.js";
import pool from "../sqlDbPool.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";
import {auditoriaEnum} from "../lib/enums.js";

export async function insert(req, res, next) {
    const {categoriaId, nombre, descripcion, precioVenta} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            INSERT INTO productos (categoria_id, nombre, descripcion, precio_venta)
            VALUES ($1, $2, $3, $4)
            RETURNING id, categoria_id AS "categoriaId", nombre, descripcion, precio_venta AS "precioVenta";
        `, [categoriaId, nombre, descripcion, precioVenta]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.PRODUCTOS_INSERT, req.ip);

        await dbClient.query('COMMIT');

        return res.status(201).json(result.rows[0]);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function insertConStock(req, res, next) {
    let dbClient;
    try {
        const {
            categoriaId, nombre, descripcion, precioVenta,
            proveedorId, costoUnitario, cantidadInicial, cantidadDisponible, fechaVencimiento
        } = req.body;

        if (Number(cantidadDisponible) > Number(cantidadInicial)) {
            return respondErrorDefault(res, 409, 'La cantidad disponible no puede superar la cantidad inicial');
        }

        dbClient = await pool.connect();
        await dbClient.query('BEGIN');

        const productoResult = await dbClient.query(`
            INSERT INTO productos (categoria_id, nombre, descripcion, precio_venta)
            VALUES ($1, $2, $3, $4)
            RETURNING id, categoria_id AS "categoriaId", nombre, descripcion, precio_venta AS "precioVenta";
        `, [categoriaId, nombre, descripcion, precioVenta]);
        const producto = productoResult.rows[0];

        const inventarioResult = await dbClient.query(`
            INSERT INTO inventarios (producto_id, proveedor_id, costo_unitario, cantidad_inicial,
                                     cantidad_disponible, fecha_vencimiento)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, producto_id AS "productoId", proveedor_id AS "proveedorId",
                costo_unitario AS "costoUnitario", cantidad_inicial AS "cantidadInicial",
                cantidad_disponible AS "cantidadDisponible", fecha_vencimiento AS "fechaVencimiento";
        `, [producto.id, proveedorId, costoUnitario, cantidadInicial, cantidadDisponible, fechaVencimiento]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.PRODUCTOS_INSERT, req.ip);
        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.INVENTARIOS_INSERT, req.ip);

        await dbClient.query('COMMIT');

        return res.status(201).json({...producto, inventario: inventarioResult.rows[0]});
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK');
        next(error);
    } finally {
        if (dbClient) dbClient.release();
    }
}

export async function update(req, res, next) {
    const {productoId} = req.params;
    const {categoriaId, nombre, descripcion, precioVenta} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            UPDATE productos
            SET categoria_id = $1,
                nombre       = $2,
                descripcion  = $3,
                precio_venta = $4
            WHERE id = $5
            RETURNING id, categoria_id AS "categoriaId", nombre, descripcion, precio_venta AS "precioVenta";
        `, [categoriaId, nombre, descripcion, precioVenta, productoId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'producto no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.PRODUCTOS_UPDATE, req.ip);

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
    const {productoId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query('SELECT p.id, p.categoria_id AS "categoriaId", c.nombre AS "categoriaNombre", p.nombre, p.descripcion, p.precio_venta AS "precioVenta" FROM productos p LEFT JOIN categorias c ON c.id = p.categoria_id WHERE p.id = $1', [productoId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'producto no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.PRODUCTOS_GET_BY_ID, req.ip);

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
            SELECT p.id,
                   p.categoria_id AS "categoriaId",
                   c.nombre       AS "categoriaNombre",
                   p.nombre,
                   p.descripcion,
                   p.precio_venta AS "precioVenta"
            FROM productos p
                     LEFT JOIN categorias c ON c.id = p.categoria_id
            ORDER BY p.id
        `);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.PRODUCTOS_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}