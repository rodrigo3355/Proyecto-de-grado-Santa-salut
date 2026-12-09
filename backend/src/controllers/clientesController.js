import {registrarAuditoria} from "../lib/auditoria.js";
import pool from "../sqlDbPool.js";
import {auditoriaEnum, CLIENTE_ABONO_TIPO} from "../lib/enums.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";

export async function insert(req, res, next) {
    const {nombre, ci, telefono} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            INSERT INTO clientes (nombre, ci, telefono)
            VALUES ($1, $2, $3)
            RETURNING id, nombre, ci, telefono, deuda;
        `, [nombre, ci, telefono]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CLIENTES_INSERT, req.ip);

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
    const {clienteId} = req.params;
    const {nombre, ci, telefono} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            UPDATE clientes
            SET nombre   = $1,
                ci       = $2,
                telefono = $3
            WHERE id = $4
            RETURNING id, nombre, ci, telefono, deuda;
        `, [nombre, ci, telefono, clienteId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'cliente no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CLIENTES_UPDATE, req.ip);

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
    const {clienteId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query('SELECT id, nombre, ci, telefono, deuda FROM clientes WHERE id = $1', [clienteId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK')
            return respondErrorDefault(res, 404, 'cliente no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CLIENTES_GET_BY_ID, req.ip);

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

        const result = await dbClient.query('SELECT id, nombre, ci, telefono, deuda FROM clientes');

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CLIENTES_GET_ALL, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function abonarDeuda(req, res, next) {
    let {clienteId, monto} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const clienteBloqueado = await dbClient.query(
            'SELECT deuda FROM clientes WHERE id = $1 FOR UPDATE',
            [clienteId]
        );

        if (clienteBloqueado.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'cliente no encontrado');
        }

        if (Number(clienteBloqueado.rows[0].deuda) === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 409, 'cliente no tiene deuda, operación cancelada');
        }

        await dbClient.query('INSERT INTO cliente_abono(cliente_id, abono, tipo) VALUES ($1, $2, $3)', [clienteId, monto, CLIENTE_ABONO_TIPO.ABONO]);

        const result = await dbClient.query(`UPDATE clientes
                                             SET deuda = deuda - $1
                                             WHERE id = $2
                                               AND deuda >= $1
                                             RETURNING id, nombre, deuda`, [monto, clienteId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 400, 'saldo superior al adeudado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CLIENTES_ABONAR, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function cargarDeudaCliente(req, res, next) {
    const {clienteId, monto} = req.body;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        await dbClient.query(
            'INSERT INTO cliente_abono(cliente_id, abono, tipo) VALUES ($1, $2, $3)',
            [clienteId, monto, CLIENTE_ABONO_TIPO.CARGO]
        );

        const result = await dbClient.query(
            'UPDATE clientes SET deuda = deuda + $1 WHERE id = $2 RETURNING id, nombre, deuda',
            [monto, clienteId]
        );

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'cliente no encontrado');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CLIENTES_CARGAR_DEUDA, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK');
        next(error);
    } finally {
        if (dbClient) dbClient.release();
    }
}

export async function getAbonosCliente(req, res, next) {
    const {clienteId} = req.params;

    const cliente = await pool.query('SELECT 1 FROM clientes WHERE id = $1', [clienteId]);

    if (cliente.rowCount === 0) {
        return respondErrorDefault(res, 404, 'cliente no encontrado');
    }


    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            SELECT id,
                   abono,
                   tipo,
                   cliente_id     AS "clienteId",
                   fecha_creacion AS "fecha"
            FROM cliente_abono
            WHERE cliente_id = $1
            ORDER BY fecha_creacion DESC
        `, [clienteId]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.CLIENTES_GET_ABONOS, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error);
    } finally {
        if (dbClient) dbClient.release();
    }
}

