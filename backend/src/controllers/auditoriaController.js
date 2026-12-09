import pool from "../sqlDbPool.js";
import {registrarAuditoria, traducirAccionAuditoria} from "../lib/auditoria.js";
import {auditoriaEnum} from "../lib/enums.js";

export async function getAll(req, res, next) {
    const {limite = 200, pagina = 1} = req.query;
    const offset = (pagina - 1) * limite;

    const countResult = await pool.query("SELECT COUNT(*) AS total FROM auditoria");

    const total = parseInt(countResult.rows[0].total, 10);

    const result = await pool.query(`
        SELECT a.id, a.metodo_id, u.nombre AS usuario_nombre, a.fecha_creacion, ip
        FROM auditoria a
                 JOIN usuarios u ON u.id = a.usuario_id
        ORDER BY a.fecha_creacion DESC
        LIMIT $1 OFFSET $2
    `, [limite, offset]);

    const registros = result.rows.map(row => ({
        id: row.id,
        usuario: row.usuario_nombre,
        ip: row.ip,
        accion: traducirAccionAuditoria(row.metodo_id),
        fecha: row.fecha_creacion,
    }));

    const dbClient = await pool.connect();
    try {
        await dbClient.query("BEGIN");

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.AUDITORIA_GET_ALL, req.ip);

        await dbClient.query("COMMIT");

        return res.json({
            data: registros,
            total,
            pagina: Number(pagina),
            limite: Number(limite),
        });
    } catch (error) {
        if (dbClient) await dbClient.query("ROLLBACK");
        next(error);
    } finally {
        if (dbClient) dbClient.release();
    }
}