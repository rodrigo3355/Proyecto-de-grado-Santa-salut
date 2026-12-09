import {registrarAuditoria} from "../lib/auditoria.js";
import pool from "../sqlDbPool.js";
import {VENTAS_ESTADO, MOVIMIENTO_TIPO, auditoriaEnum} from "../lib/enums.js";
import {respondErrorDefault} from "../middleware/validation/errors.js";

export async function cajaId(req, res, next) {
    const {cajaId} = req.params;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            SELECT caja.id,
                   u.nombre,
                   r.nombre                       AS "rol",
                   cs.fecha_apertura              AS "fechaApertura",
                   cs.monto_inicial               AS "montoInicial",
                   COALESCE(mt.total_ingresos, 0) AS "totalIngresos"
            FROM caja
                     JOIN usuarios u ON u.id = caja.usuario_id
                     JOIN roles r ON u.rol_id = r.id
                     JOIN caja_session cs ON caja.id = cs.caja_id
                     LEFT JOIN (SELECT caja_session_id,
                                       SUM(CASE WHEN tipo IN ('${MOVIMIENTO_TIPO.INGRESO}', '${MOVIMIENTO_TIPO.DEPOSITO}') THEN monto ELSE 0 END) AS total_ingresos
                                FROM movimientos_caja
                                GROUP BY caja_session_id) mt ON mt.caja_session_id = cs.id
            WHERE caja.id = $1
            ORDER BY cs.id DESC
            LIMIT 1
        `, [cajaId]);

        if (result.rowCount === 0) {
            await dbClient.query('ROLLBACK');
            return respondErrorDefault(res, 404, 'caja no encontrada');
        }

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.REPORTES_CAJA_ID, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK');
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function estadisticas(req, res, next) {
    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            SELECT (SELECT COALESCE(SUM(total), 0)
                    FROM ventas
                    WHERE estado = '${VENTAS_ESTADO.COMPLETADA}'
                      AND fecha::date = CURRENT_DATE)                                 AS "ventasHoy",
                   (SELECT COALESCE(SUM(total), 0)
                    FROM ventas
                    WHERE estado = '${VENTAS_ESTADO.COMPLETADA}'
                      AND EXTRACT(MONTH FROM fecha) = EXTRACT(MONTH FROM CURRENT_DATE)
                      AND EXTRACT(YEAR FROM fecha) = EXTRACT(YEAR FROM CURRENT_DATE)) AS "ventasMes",
                   (SELECT COUNT(*) FROM clientes WHERE deuda <> 0)                   AS "clientesDeuda",
                   (SELECT COUNT(DISTINCT producto_id)
                    FROM inventarios
                    WHERE cantidad_disponible <= 5)                                   AS "stockBajo",
                   (SELECT COALESCE(ARRAY_AGG(ROW_TO_JSON(totalTop)), ARRAY []::json[])
                    FROM (SELECT p.nombre, SUM(dv.cantidad)::int AS ventas
                          FROM detalle_venta dv
                                   JOIN public.productos p ON p.id = dv.producto_id
                                   JOIN public.ventas v ON v.id = dv.venta_id
                          WHERE v.estado = '${VENTAS_ESTADO.COMPLETADA}'
                          GROUP BY p.nombre
                          ORDER BY ventas DESC
                          LIMIT 5) totalTop)                                          AS "totalTop",
                   (SELECT COALESCE(ARRAY_AGG(ROW_TO_JSON(menosVendidos)), ARRAY []::json[])
                    FROM (SELECT p.nombre, SUM(dv.cantidad)::int AS ventas
                          FROM detalle_venta dv
                                   JOIN public.productos p ON p.id = dv.producto_id
                                   JOIN public.ventas v ON v.id = dv.venta_id
                          WHERE v.estado = '${VENTAS_ESTADO.COMPLETADA}'
                          GROUP BY p.nombre
                          ORDER BY ventas ASC
                          LIMIT 5) menosVendidos)                                     AS "menosVendidos",
                   (SELECT COALESCE(ARRAY_AGG(ROW_TO_JSON(ventasDiarias) ORDER BY ventasDiarias.fecha),
                                    ARRAY []::json[])
                    FROM (SELECT fecha::date AS fecha, COALESCE(SUM(total), 0)::numeric AS total
                          FROM ventas
                          WHERE estado = '${VENTAS_ESTADO.COMPLETADA}'
                            AND fecha::date BETWEEN (CURRENT_DATE - 6) AND CURRENT_DATE
                          GROUP BY fecha::date) ventasDiarias)                        AS "ventasDiarias"`);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.REPORTES_ESTADISTICAS, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}

export async function ventasUltimosDias(req, res, next) {
    const {dias} = req.query;
    const limite = Number(dias) || 7;

    const dbClient = await pool.connect();
    try {
        await dbClient.query('BEGIN');

        const result = await dbClient.query(`
            SELECT COALESCE(SUM(total), 0) AS total, fecha::date AS dia
            FROM ventas
            WHERE estado = '${VENTAS_ESTADO.COMPLETADA}'
              AND fecha::date >= (CURRENT_DATE - $1::integer)
            GROUP BY fecha::date
            ORDER BY dia
        `, [limite]);

        await registrarAuditoria(dbClient, req.user.id, auditoriaEnum.REPORTES_ESTADISTICAS, req.ip);

        await dbClient.query('COMMIT');

        return res.status(200).json(result.rows);
    } catch (error) {
        if (dbClient) await dbClient.query('ROLLBACK')
        next(error)
    } finally {
        if (dbClient) dbClient.release()
    }
}