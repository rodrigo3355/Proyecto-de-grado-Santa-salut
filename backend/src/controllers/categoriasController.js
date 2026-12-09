import {registrarAuditoria} from "../lib/auditoria.js";
import pool from "../sqlDbPool.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";
import {auditoriaEnum} from "../lib/enums.js";

export async function insert(req, res, next) {
    const {nombre, descripcion} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            INSERT INTO categorias (nombre, descripcion)
            VALUES ($1, $2)
            RETURNING id,nombre,descripcion;
        `, [nombre, descripcion]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CATEGORIAS_INSERT, req.ip);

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
    const {categoriaId} = req.params;

    const {nombre, descripcion} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            UPDATE categorias
            SET nombre      = $1,
                descripcion = $2
            WHERE id = $3
            RETURNING id,nombre,descripcion;
        `, [nombre, descripcion, categoriaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'categoria no encontrada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CATEGORIAS_UPDATE, req.ip);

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
    const {categoriaId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query('SELECT id,nombre,descripcion FROM categorias WHERE id = $1', [categoriaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'No existe la categoria consultada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CATEGORIAS_GET_BY_ID, req.ip);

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

        const result = await dbClient.query('SELECT id,nombre,descripcion FROM categorias');

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CATEGORIAS_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}