TRUNCATE TABLE public.ventas_anuladas,public.auditoria,public.controladores,public.metodos, public.caja,public.caja_session,public.categorias,public.cliente_abono,public.clientes,public.detalle_venta,public.inventarios,public.movimientos_caja,public.productos,public.proveedores,public.roles,public.usuarios,public.ventas RESTART IDENTITY;

/* roles */
INSERT INTO public.roles (nombre, fecha_creacion, fecha_actualizacion)
VALUES ('administrador', NOW(), NOW()),
       ('vendedor', NOW(), NOW());

INSERT INTO public.usuarios (nombre, email, password, rol_id, activo, baneado, fecha_creacion, fecha_actualizacion)
VALUES ('dokuda', 'dokuda@salut.bo', '$2b$11$Byryv2RStoU5/9XMYJsSEOuEA8cFHM6kI.ckOIXmaP0Gq/dnN.4UC', 1, TRUE, FALSE,
        '2026-03-29 15:41:03.156030 +00:00', '2026-03-31 14:54:46.226143 +00:00'),
('Vendedor Test', 'vendedor@salut.bo', '$2b$10$F2d7cMmQ2mdMiH0ik6q0OuqqZoKIKnLWWB8fXqvVBnIOo0OR8c.X6', 2, TRUE, FALSE,
    NOW(), NOW());
INSERT INTO public.clientes(nombre, ci, telefono, deuda)
VALUES ('Consumidor Final', '0', '132456789', 0),
       ('antonio', '432423-a', '132456789', 400);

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