import { get, post } from "./api";

export const getProductosDisponibles = async () => {
  return await get("/inventarios/disponible");
};

export const getInventarios = async () => {
  return await get("/inventarios");
};

export const createInventario = async (data) => {
  return await post("/inventarios", data);
};