import express from 'express';
import authRoutes from './authRouters.js';
import cajaRouters from "./cajaRouters.js";
import categoriasRouters from "./categoriasRouters.js";
import detalleVentas from "./detalleVentasRouters.js";
import inventariosRouters from "./inventarioRouters.js";
import movimientosCajaRouters from "./movimientosCajaRouters.js";
import productosRouters from "./productosRouters.js";
import reportesRouters from "./reportesRouters.js";
import rolesRouters from "./rolesRouters.js";
import usuariosRouters from "./usuariosRouters.js";
import ventasRouters from "./ventasRouters.js";
import clientesRouters from "./clientesRouters.js";
import proveedoresRouters from "./proveedoresRouters.js";
import cajaSessionRouters from "./cajaSessionRouters.js";
import auditoriaRouters from "./auditoriaRouters.js";


const router = express.Router();

const routes = [
    {path: '/auth', handler: authRoutes},
    {path: '/caja/session', handler: cajaSessionRouters},
    {path: '/caja', handler: cajaRouters},
    {path: '/categorias', handler: categoriasRouters},
    {path: '/detalleVentas', handler: detalleVentas},
    {path: '/inventarios', handler: inventariosRouters},
    {path: '/movimiento/caja', handler: movimientosCajaRouters},
    {path: '/productos', handler: productosRouters},
    {path: '/reportes', handler: reportesRouters},
    {path: '/roles', handler: rolesRouters},
    {path: '/usuarios', handler: usuariosRouters},
    {path: '/ventas', handler: ventasRouters},
    {path: '/clientes', handler: clientesRouters},
    {path: '/proveedores', handler: proveedoresRouters},
    {path: '/auditoria', handler: auditoriaRouters},
];

routes.forEach(route => {
    router.use(route.path, route.handler);
});

export default router;