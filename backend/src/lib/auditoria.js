import {ACCIONES} from "./enums.js";

export async function registrarAuditoria(db, usuario_id, codigoAuditoria, ip) {
    await db.query(
        `INSERT INTO auditoria (usuario_id, metodo_id, ip)
         VALUES ($1, $2, $3)`,
        [
            usuario_id,
            codigoAuditoria,
            ip
        ]
    );
}

export function traducirAccionAuditoria(metodoId) {
    return ACCIONES[metodoId] || `Acción #${metodoId}`;
}