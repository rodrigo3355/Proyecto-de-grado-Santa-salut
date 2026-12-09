import { get, post, put, del } from "./api";

const toBackend = (proveedor) => ({
  nombre: proveedor.nombre,
  ci: proveedor.ci,
  telefono: proveedor.telefono,
});

const toFrontend = (backend) => ({
  id: backend.id,
  nombre: backend.nombre,
  ci: backend.ci,
  telefono: backend.telefono,
});

export const getProveedores = async () => {
  const data = await get("/proveedores");
  return data.map(toFrontend);
};

export const getProveedor = async (id) => {
  const data = await get(`/proveedores/${id}`);
  return toFrontend(data);
};

export const createProveedor = async (proveedor) => {
  const data = await post("/proveedores", toBackend(proveedor));
  return toFrontend(data);
};

export const updateProveedor = async (id, proveedor) => {
  const data = await put(`/proveedores/${id}`, toBackend(proveedor));
  return toFrontend(data);
};

export const deleteProveedor = async (id) => {
  await del(`/proveedores/${id}`);
};