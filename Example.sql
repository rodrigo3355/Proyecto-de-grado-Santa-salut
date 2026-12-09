TRUNCATE TABLE public.ventas_anuladas,public.auditoria,public.controladores,public.metodos, public.caja,public.caja_session,public.categorias,public.cliente_abono,public.clientes,public.detalle_venta,public.inventarios,public.movimientos_caja,public.productos,public.proveedores,public.roles,public.usuarios,public.ventas RESTART IDENTITY;

/* roles */
INSERT INTO public.roles (nombre, fecha_creacion, fecha_actualizacion)
VALUES ('administrador', NOW(), NOW()),
       ('vendedor', NOW(), NOW());

/* Tabla usuarios */
INSERT INTO public.usuarios (nombre, email, password, rol_id, activo, baneado, fecha_creacion, fecha_actualizacion)
VALUES ('Administrador', 'admin@salut.bo', '$2b$11$Byryv2RStoU5/9XMYJsSEOuEA8cFHM6kI.ckOIXmaP0Gq/dnN.4UC', 1, TRUE,
        TRUE, '2026-03-29 15:37:30.506549 +00:00', '2026-03-29 15:37:30.506549 +00:00'),
       ('MasterDokuda', 'MasterDokuda@salut.bo', '$2b$11$Byryv2RStoU5/9XMYJsSEOuEA8cFHM6kI.ckOIXmaP0Gq/dnN.4UC', 1,
        FALSE, FALSE, '2026-03-28 19:42:03.133000 +00:00', '2026-03-29 16:10:57.396362 +00:00'),
       ('dokuda', 'dokuda@salut.bo', '$2b$11$Byryv2RStoU5/9XMYJsSEOuEA8cFHM6kI.ckOIXmaP0Gq/dnN.4UC', 1, TRUE, FALSE,
        '2026-03-29 15:41:03.156030 +00:00', '2026-03-31 14:54:46.226143 +00:00'),
       ('Vendedor Test', 'vendedor@salut.bo', '$2b$10$F2d7cMmQ2mdMiH0ik6q0OuqqZoKIKnLWWB8fXqvVBnIOo0OR8c.X6', 2, TRUE, FALSE,
        NOW(), NOW());

/* categorias */
INSERT INTO public.categorias (nombre, descripcion, fecha_creacion, fecha_actualizacion)
VALUES ('bebida alcoholica', NULL, '2026-04-06 20:53:51.776123 +00:00', '2026-04-06 20:53:51.776123 +00:00'),
       ('bebida', NULL, '2026-04-06 20:53:51.776123 +00:00', '2026-04-06 20:53:51.776123 +00:00');

/* proveedores */
INSERT INTO public.proveedores (nombre, ci, fecha_creacion, fecha_actualizacion)
VALUES ('dokuda logistic S.a', '123456789-a', '2026-04-05 22:29:39.430782 +00:00', '2026-04-05 22:29:39.430782 +00:00'),
       ('123 dokuda LTDA', '123456789-b', '2026-04-05 22:29:39.430782 +00:00', '2026-04-05 22:29:39.430782 +00:00'),
       ('dorukuda', '123456789-c', '2026-04-05 22:29:39.430782 +00:00', '2026-04-05 22:29:39.430782 +00:00');

/* productos */
INSERT INTO public.productos (categoria_id, nombre, descripcion, precio_venta, fecha_creacion,
                              fecha_actualizacion)
VALUES (1, 'Singani 750ml', NULL, 95.80, '2026-04-06 20:58:03.586251 +00:00',
        '2026-04-06 20:58:03.586251 +00:00'),
       (2, 'Coca-Cola 1L', NULL, 15.50, '2026-04-06 20:58:03.586251 +00:00',
        '2026-04-06 20:58:03.586251 +00:00'),
       (2, 'Coca-Cola 500ml', NULL,  10.00, '2026-04-06 20:58:03.586251 +00:00',
        '2026-04-06 20:58:03.586251 +00:00'),
       (2, 'Pepsi 600ml', NULL,  11.60, '2026-04-06 20:58:03.586251 +00:00',
        '2026-04-06 20:58:03.586251 +00:00'),
       (2, 'Pepsi 355ml', NULL,  8.00, '2026-04-06 20:58:03.586251 +00:00',
        '2026-04-06 20:58:03.586251 +00:00');

/* inventario */
INSERT INTO public.inventarios (producto_id, proveedor_id, costo_unitario, cantidad_inicial, cantidad_disponible,
                                fecha_vencimiento, fecha_creacion, fecha_actualizacion)
VALUES (1, 1, 40.00, 50, 12, '2027-12-01 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00'),
       (1, 1, 42.00, 30, 5, '2028-06-15 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00'),
       (2, 1, 8.00, 200, 45, '2026-09-01 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00'),
       (2, 1, 8.50, 100, 20, '2026-12-01 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00'),
       (3, 1, 5.50, 150, 80, '2026-10-01 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00'),
       (3, 1, 5.00, 100, 3, '2027-01-01 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00'),
       (4, 2, 6.00, 120, 60, '2026-08-15 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00'),
       (4, 2, 6.50, 80, 0, '2026-07-01 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00'),
       (5, 2, 4.00, 100, 50, '2027-03-01 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00'),
       (5, 3, 3.50, 60, 2, '2026-11-01 00:00:00+00:00', '2026-04-07 00:11:46.256406 +00:00',
        '2026-04-07 00:11:46.256406 +00:00');


/* clientes */
INSERT INTO public.clientes (ci, nombre, telefono, deuda, fecha_creacion, fecha_actualizacion)
VALUES ('0', 'Consumidor Final', '132456789', 0, '2026-04-04 23:37:40.352402 +00:00',
        '2026-04-04 23:37:40.352402 +00:00'),
       ('12345678-a', 'Juan Pérez', '132456789', 0, '2026-04-04 23:37:40.352402 +00:00',
        '2026-04-04 23:37:40.352402 +00:00'),
       ('87654321-aa', 'María López', '132456789', 50, '2026-04-04 23:38:18.719805 +00:00',
        '2026-04-04 23:38:18.719805 +00:00');

/* Caja */
INSERT INTO public.caja (usuario_id, fecha_creacion, fecha_actualizacion)
VALUES (1, '2026-04-10 13:17:04.073000 +00:00', '2026-04-10 13:17:09.013000 +00:00'),
       (1, '2026-04-10 13:17:04.073000 +00:00', '2026-04-10 13:17:09.013000 +00:00'),
       (1, '2026-04-10 13:17:06.953000 +00:00', '2026-04-10 13:17:10.028000 +00:00'),
       (1, '2026-04-10 13:17:07.954000 +00:00', '2026-04-10 13:17:10.993000 +00:00');

/* caja session */
INSERT INTO public.caja_session (usuario_id, caja_id, estado, monto_inicial, monto_final, total_ingresos,
                                 total_egresos, diferencia, fecha_apertura, fecha_cierre, fecha_creacion,
                                 fecha_actualizacion)
VALUES (1, 1, 'Abierto', 10000, 0, 0, 0, 0, '2026-04-10 13:20:15.346000 +00:00', null,
        '2026-04-10 17:21:35.684948 +00:00', '2026-04-10 17:22:34.179757 +00:00'),
       (1, 2, 'Abierto', 10000, 0, 0, 0, 0, '2026-04-10 13:20:15.346000 +00:00', null,
        '2026-04-10 17:21:35.684948 +00:00', '2026-04-10 17:22:54.563586 +00:00'),
       (1, 3, 'Abierto', 10000, 0, 0, 0, 0, '2026-04-10 13:20:15.346000 +00:00', null,
        '2026-04-10 17:21:35.684948 +00:00', '2026-04-10 17:22:54.563586 +00:00'),
       (1, 4, 'Abierto', 10000, 0, 0, 0, 0, '2026-04-10 13:20:15.346000 +00:00', null,
        '2026-04-10 17:21:35.684948 +00:00', '2026-04-10 17:22:54.563586 +00:00');

/* Ventas */
INSERT INTO public.ventas (cliente_id, usuario_id, caja_session_id, total, metodo_pago, estado, fecha,
                           fecha_creacion, fecha_actualizacion)
VALUES (1, 1, 1, 0, 'Efectivo', 'Borrador', '2026-04-10 14:15:39.481000 +00:00',
        '2026-04-10 14:15:41.677000 +00:00', '2026-04-10 14:15:43.536000 +00:00');

/* Detalle de ventas */
INSERT INTO public.detalle_venta (venta_id, producto_id, inventario_id, cantidad, precio_unitario, fecha_creacion,
                                  fecha_actualizacion)
VALUES (1, 1, 1, 10, 100, '2026-04-10 13:33:38.846000 +00:00', '2026-04-10 18:16:16.522186 +00:00'),
       (1, 1, 1, 10, 100, '2026-04-10 13:33:38.846000 +00:00', '2026-04-10 18:16:16.522186 +00:00'),
       (1, 1, 1, 10, 100, '2026-04-10 13:33:38.846000 +00:00', '2026-04-10 18:16:23.190108 +00:00');

/* movimiento de caja */
INSERT INTO public.movimientos_caja (caja_session_id, tipo, monto, descripcion, fecha_creacion, fecha_actualizacion)
VALUES (1, 'Egreso', 1100, 'Pago a terceros', '2026-04-10 18:59:27.603617 +00:00',
        '2026-04-10 18:59:27.603617 +00:00');

/* AUDITORIA */

INSERT INTO public.controladores(nombre) VALUES ('AUTH') ;
INSERT INTO public.controladores(nombre) VALUES ('CAJA') ;
INSERT INTO public.controladores(nombre) VALUES ('CAJA_SESSION') ;
INSERT INTO public.controladores(nombre) VALUES ('CATEGORIAS') ;
INSERT INTO public.controladores(nombre) VALUES ('CLIENTES') ;
INSERT INTO public.controladores(nombre) VALUES ('DETALLE_VENTA') ;
INSERT INTO public.controladores(nombre) VALUES ('INVENTARIOS') ;
INSERT INTO public.controladores(nombre) VALUES ('MOVIMIENTOS_CAJA') ;
INSERT INTO public.controladores(nombre) VALUES ('PRODUCTOS') ;
INSERT INTO public.controladores(nombre) VALUES ('PROVEEDORES') ;
INSERT INTO public.controladores(nombre) VALUES ('REPORTES') ;
INSERT INTO public.controladores(nombre) VALUES ('ROLES') ;
INSERT INTO public.controladores(nombre) VALUES ('USUARIOS') ;
INSERT INTO public.controladores(nombre) VALUES ('VENTAS') ;
INSERT INTO public.controladores(nombre) VALUES ('AUDITORIA') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10001,1,'LOGIN') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10101,2,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10102,2,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10103,2,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10104,2,'GET_ALL') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10201,3,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10202,3,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10203,3,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10204,3,'GET_ALL') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10205,3,'CERRAR') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10206,3,'GET_ACTIVA') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10301,4,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10302,4,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10303,4,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10304,4,'GET_ALL') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10401,5,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10402,5,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10403,5,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10404,5,'GET_ALL') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10405,5,'ABONAR') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10406,5,'CARGAR_DEUDA') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10407,5,'GET_ABONOS') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10501,6,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10502,6,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10503,6,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10504,6,'GET_ALL') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10601,7,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10602,7,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10603,7,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10604,7,'GET_ALL') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10605,7,'DISPONIBLE') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10701,8,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10702,8,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10703,8,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10704,8,'GET_ALL') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10801,9,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10802,9,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10803,9,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10804,9,'GET_ALL') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10901,10,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10902,10,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10903,10,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (10904,10,'GET_ALL') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11001,11,'CAJA_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11002,11,'ESTADISTICAS') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11101,12,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11102,12,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11103,12,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11104,12,'GET_ALL') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11201,13,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11202,13,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11203,13,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11204,13,'GET_ALL') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11301,14,'INSERT') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11302,14,'UPDATE') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11303,14,'GET_BY_ID') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11304,14,'GET_ALL') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11305,14,'CONFIRM') ;
INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11306,14,'ANULAR') ;

INSERT INTO public.metodos(codigo, controlador_id, nombre) VALUES (11401,15,'GET_ALL') ;