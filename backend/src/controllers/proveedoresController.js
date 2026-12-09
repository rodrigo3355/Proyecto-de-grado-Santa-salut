import {registrarAuditoria} from "../lib/auditoria.js";
import pool from "../sqlDbPool.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";
import {auditoriaEnum} from "../lib/enums.js";

export async function insert(req, res, next) {
    const {nombre, ci, telefono} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            INSERT INTO proveedores (nombre, ci, telefono)
            VALUES ($1, $2, $3)
            RETURNING id,nombre,ci,telefono;
        `, [nombre, ci, telefono]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.PROVEEDORES_INSERT, req.ip);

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
    const {proveedorId} = req.params;
    const {nombre, ci, telefono} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            UPDATE proveedores
            SET nombre   = $1,
                ci       = $2,
                telefono = $3
            WHERE id = $4
            RETURNING id,nombre,ci,telefono;
        `, [nombre, ci, telefono, proveedorId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'proveedor no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.PROVEEDORES_UPDATE, req.ip);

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
    const {proveedorId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query('SELECT id,nombre,ci,telefono FROM proveedores WHERE id = $1', [proveedorId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'proveedor no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.PROVEEDORES_GET_BY_ID, req.ip);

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

        const result = await dbClient.query('SELECT id,nombre,ci,telefono FROM proveedores');

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.PROVEEDORES_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}