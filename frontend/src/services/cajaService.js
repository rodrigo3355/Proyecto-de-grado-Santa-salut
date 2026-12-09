import {get, post} from "./api";

export const CAJA_ID = 1;

export const getCaja = async (id = CAJA_ID) => await get(`/caja/${id}`);

// Backend mantiene el enfoque actual: 201 si crea, 409 si ya existe.
// Ante 409 se consulta la caja existente para recuperar id/usuarioId.
export const ensureCajaPrincipal = async () => {
  try {
    return await post("/caja", {});
  } catch (error) {
    if (error.status === 409) {
      return await getCaja(CAJA_ID);
    }
    throw error;
  }
};

export const getCajaSessions = async () => await get("/caja/session");
export const createCajaSession = async (data) => await post("/caja/session", data);
export const cerrarCajaSession = async (id, data = {}) => {
  return await post(`/caja/session/${id}/cerrar`, data);
};

export const getCajaActiva = async () => {
  try {
    const activa = await get("/caja/session/activa");
    if (!activa) return null;
    return {
      id: activa.id,
      cajaId: activa.cajaId,
      usuarioId: activa.usuarioId,
      usuarioNombre: activa.usuarioNombre,
      estado: activa.estado,
      montoInicial: Number(activa.montoInicial) || 0,
      montoFinal: Number(activa.montoFinal) || 0,
      totalIngresos: Number(activa.totalIngresos) || 0,
      totalEgresos: Number(activa.totalEgresos) || 0,
      diferencia: Number(activa.diferencia) || 0,
      fechaApertura: activa.fechaApertura,
      fechaCierre: activa.fechaCierre,
    };
  } catch (error) {
    console.error("Error al obtener caja activa:", error);
    throw error;
  }
};