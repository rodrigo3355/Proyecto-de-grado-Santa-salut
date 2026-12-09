import { get } from "./api";

export const getEstadisticas = async () => {
    return await get("/reportes/estadisticas");
};

export const getReporteCaja = async (cajaId) => {
    return await get(`/reportes/caja/${cajaId}`);
};

export const getVentasUltimosDias = async (dias = 7) => {
    return await get(`/reportes/ventas-ultimos-dias?dias=${dias}`);
};