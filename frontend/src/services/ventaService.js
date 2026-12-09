import { get, post, put } from "./api";

export const createVentaBorrador = async (data) => {
    return await post("/ventas", data);
};

export const getVentas = async () => {
    return await get("/ventas");
};

export const getVenta = async (id) => {
    return await get(`/ventas/${id}`);
};

export const updateVenta = async (id, data) => {
    return await put(`/ventas/${id}`, data);
};

export const confirmarVenta = async (id) => {
    return await post(`/ventas/${id}/confirm`, {});
};

export const addDetalleVenta = async (data) => {
    return await post("/detalleVentas", data);
};

export const updateDetalleVenta = async (id, data) => {
    return await put(`/detalleVentas/${id}`, data);
};

export const getDetalleVenta = async (id) => {
    return await get(`/detalleVentas/${id}`);
};

export const anularVenta = async (id, motivo) => {
    return await post(`/ventas/${id}/anular`, { motivo });
};