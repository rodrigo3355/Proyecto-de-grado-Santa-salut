// src/services/productoService.js
import {get, post, put, del} from "./api";
import {fechaInputAISO} from "../utils/fechas";

const toBackend = (producto) => ({
    categoriaId: producto.categoriaId,
    nombre: producto.nombre,
    descripcion: producto.descripcion || "",
    precioVenta: producto.precioVenta,
});

const toFrontend = (backend) => ({
    id: backend.id,
    categoriaId: backend.categoriaId,
    nombre: backend.nombre,
    categoriaNombre: backend.categoriaNombre,
    descripcion: backend.descripcion || "",
    precio_venta: backend.precioVenta,
});

export const getProductos = async () => {
    const data = await get("/productos");
    return data.map(toFrontend);
};

export const getProducto = async (id) => {
    const data = await get(`/productos/${id}`);
    return toFrontend(data);
};

export const createProducto = async (producto) => {
    const data = await post("/productos", toBackend(producto));
    return toFrontend(data);
};

// Producto + stock inicial en una sola petición atómica (todo o nada).
export const createProductoConStock = async (producto, stock) => {
    const data = await post("/productos/con-stock", {
        ...toBackend(producto),
        proveedorId: Number(stock.proveedorId),
        costoUnitario: Number(stock.precio_compra),
        cantidadInicial: Number(stock.cantidad_inicial),
        cantidadDisponible: Number(stock.cantidad_inicial),
        fechaVencimiento: fechaInputAISO(stock.fecha_vencimiento),
    });
    return toFrontend(data);
};

export const updateProducto = async (id, producto) => {
    const data = await put(`/productos/${id}`, toBackend(producto));
    return toFrontend(data);
};

// Nota: deleteProducto ya no se usa, pero lo dejamos por si acaso
export const deleteProducto = async (id) => {
    await del(`/productos/${id}`);
};