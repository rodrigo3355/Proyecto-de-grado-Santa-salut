import { get, post, put, del } from "./api";

// Mapeo backend -> frontend
const toFrontend = (backend) => ({
  id: backend.id,
  nombre: backend.nombre,
  email: backend.email,
  rol: backend.rol === "administrador" ? "admin" : "caja",
  rolTexto: backend.rol, // "administrador" o "cajero"
  activo: backend.activo,
  baneado: backend.baneado,
});

export const getUsuarios = async () => {
  const data = await get("/usuarios");
  return data.map(toFrontend);
};

export const getUsuario = async (id) => {
  const data = await get(`/usuarios/${id}`);
  return toFrontend(data);
};

export const createUsuario = async (usuario) => {
  const data = await post("/usuarios", {
    nombre: usuario.nombre,
    email: usuario.email || "",
    password: usuario.password,
    rolId: usuario.rolId,
    activo: usuario.activo,
    baneado: usuario.baneado,
  });
  return toFrontend(data);
};

export const updateUsuario = async (id, usuario) => {
  const data = await put(`/usuarios/${id}`, {
    nombre: usuario.nombre,
    email: usuario.email || "",
    password: usuario.password,
    rolId: usuario.rolId,
    activo: usuario.activo,
    baneado: usuario.baneado,
  });
  return toFrontend(data);
};

export const deleteUsuario = async (id) => {
};