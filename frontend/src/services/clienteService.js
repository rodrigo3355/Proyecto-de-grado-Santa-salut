import { get, post, put } from "./api";

const toBackend = (cliente) => ({
  nombre: cliente.nombre,
  ci: cliente.ci,
  telefono: cliente.telefono, // Enviar como string, el backend lo convierte
});

const toFrontend = (backend) => ({
  id: backend.id,
  nombre: backend.nombre,
  ci: backend.ci,
  telefono: backend.telefono || '', // Convertir a string para mostrar
  deuda: parseFloat(backend.deuda) || 0,
});

export const getClientes = async () => {
  const data = await get("/clientes");
  return data.map(toFrontend);
};

export const getCliente = async (id) => {
  const data = await get(`/clientes/${id}`);
  return toFrontend(data);
};

export const createCliente = async (cliente) => {
  const data = await post("/clientes", toBackend(cliente));
  return toFrontend(data);
};

export const updateCliente = async (id, cliente) => {
  const data = await put(`/clientes/${id}`, toBackend(cliente));
  return toFrontend(data);
};

export const abonarDeuda = async (clienteId, monto) => {
  const data = await post("/clientes/abonar", { clienteId, monto });
  return data;
};

export const cargarDeudaCliente = async (clienteId, monto) => {
  return await post("/clientes/cargar-deuda", { clienteId, monto });
};

export const getAbonosCliente = async (clienteId) => {
  return await get(`/clientes/${clienteId}/abonos`);
};