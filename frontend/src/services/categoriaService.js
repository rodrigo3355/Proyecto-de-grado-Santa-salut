// src/services/categoriaService.js
import { get, post, put } from "./api";

export const getCategorias = async () => {
  return await get("/categorias");
};

export const createCategoria = async (categoria) => {
  return await post("/categorias", categoria);
};

export const updateCategoria = async (id, categoria) => {
  return await put(`/categorias/${id}`, categoria);
};
