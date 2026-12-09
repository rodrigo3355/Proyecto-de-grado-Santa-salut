--
-- PostgreSQL database dump
--

\restrict kjCYH1YrhK6GxkQjeyH1L9Lac5VwZYZHDDTyf2ibWWew5MiUSTtCtWfLi6063JO

-- Dumped from database version 18.4 (Debian 18.4-1.pgdg13+1)
-- Dumped by pg_dump version 18.3

-- Started on 2026-11-25 13:27:32

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 3731 (class 1262 OID 16388)
-- Name: santa_salut; Type: DATABASE; Schema: -; Owner: username
--

CREATE DATABASE santa_salut WITH TEMPLATE = template0 ENCODING = 'UTF8' LOCALE_PROVIDER = libc LOCALE = 'en_US.utf8';


ALTER DATABASE santa_salut OWNER TO username;

\unrestrict kjCYH1YrhK6GxkQjeyH1L9Lac5VwZYZHDDTyf2ibWWew5MiUSTtCtWfLi6063JO
\connect santa_salut
\restrict kjCYH1YrhK6GxkQjeyH1L9Lac5VwZYZHDDTyf2ibWWew5MiUSTtCtWfLi6063JO

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 219 (class 1259 OID 16390)
-- Name: auditoria; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.auditoria (
                                  id integer NOT NULL,
                                  usuario_id integer NOT NULL,
                                  metodo_id integer NOT NULL,
                                  ip inet NOT NULL,
                                  fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                  fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.auditoria OWNER TO username;

--
-- TOC entry 220 (class 1259 OID 16403)
-- Name: auditoria_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.auditoria_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.auditoria_id_seq OWNER TO username;

--
-- TOC entry 3732 (class 0 OID 0)
-- Dependencies: 220
-- Name: auditoria_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.auditoria_id_seq OWNED BY public.auditoria.id;


--
-- TOC entry 221 (class 1259 OID 16404)
-- Name: caja; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.caja (
                             id integer NOT NULL,
                             usuario_id integer NOT NULL,
                             fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                             fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.caja OWNER TO username;

--
-- TOC entry 222 (class 1259 OID 16413)
-- Name: caja_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.caja_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.caja_id_seq OWNER TO username;

--
-- TOC entry 3733 (class 0 OID 0)
-- Dependencies: 222
-- Name: caja_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.caja_id_seq OWNED BY public.caja.id;


--
-- TOC entry 223 (class 1259 OID 16414)
-- Name: caja_session; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.caja_session (
                                     id integer NOT NULL,
                                     usuario_id integer NOT NULL,
                                     caja_id integer NOT NULL,
                                     estado character varying(100) DEFAULT 'Abierto'::character varying NOT NULL,
                                     monto_inicial numeric NOT NULL,
                                     monto_final numeric DEFAULT 0 NOT NULL,
                                     total_ingresos numeric DEFAULT 0 NOT NULL,
                                     total_egresos numeric DEFAULT 0 NOT NULL,
                                     diferencia numeric DEFAULT 0 NOT NULL,
                                     fecha_apertura timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                     fecha_cierre timestamp with time zone,
                                     fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                     fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                     CONSTRAINT caja_session_check CHECK (((((estado)::text = 'Abierto'::text) AND (fecha_cierre IS NULL)) OR (((estado)::text = 'Cerrada'::text) AND (fecha_cierre IS NOT NULL)))),
                                     CONSTRAINT caja_session_estado_check CHECK (((estado)::text = ANY ((ARRAY['Abierto'::character varying, 'Cerrada'::character varying])::text[]))),
                                     CONSTRAINT caja_session_monto_final_check CHECK ((monto_final >= (0)::numeric)),
                                     CONSTRAINT caja_session_monto_inicial_check CHECK ((monto_inicial >= (0)::numeric)),
                                     CONSTRAINT caja_session_total_egresos_check CHECK ((total_egresos >= (0)::numeric)),
                                     CONSTRAINT caja_session_total_ingresos_check CHECK ((total_ingresos >= (0)::numeric))
);


ALTER TABLE public.caja_session OWNER TO username;

--
-- TOC entry 224 (class 1259 OID 16442)
-- Name: caja_session_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.caja_session_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.caja_session_id_seq OWNER TO username;

--
-- TOC entry 3734 (class 0 OID 0)
-- Dependencies: 224
-- Name: caja_session_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.caja_session_id_seq OWNED BY public.caja_session.id;


--
-- TOC entry 225 (class 1259 OID 16443)
-- Name: categorias; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.categorias (
                                   id integer NOT NULL,
                                   nombre character varying(100) NOT NULL,
                                   descripcion text,
                                   fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                   fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.categorias OWNER TO username;

--
-- TOC entry 226 (class 1259 OID 16454)
-- Name: categorias_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.categorias_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categorias_id_seq OWNER TO username;

--
-- TOC entry 3735 (class 0 OID 0)
-- Dependencies: 226
-- Name: categorias_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.categorias_id_seq OWNED BY public.categorias.id;


--
-- TOC entry 227 (class 1259 OID 16455)
-- Name: cliente_abono; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.cliente_abono (
                                      id integer NOT NULL,
                                      cliente_id integer NOT NULL,
                                      abono numeric NOT NULL,
                                      tipo character varying(20) DEFAULT 'Abono'::character varying NOT NULL,
                                      fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                      fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                      CONSTRAINT cliente_abono_abono_check CHECK ((abono >= (0)::numeric)),
                                      CONSTRAINT cliente_abono_tipo_check CHECK (((tipo)::text = ANY ((ARRAY['Abono'::character varying, 'Cargo'::character varying])::text[])))
);


ALTER TABLE public.cliente_abono OWNER TO username;

--
-- TOC entry 228 (class 1259 OID 16470)
-- Name: cliente_abono_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.cliente_abono_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cliente_abono_id_seq OWNER TO username;

--
-- TOC entry 3736 (class 0 OID 0)
-- Dependencies: 228
-- Name: cliente_abono_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.cliente_abono_id_seq OWNED BY public.cliente_abono.id;


--
-- TOC entry 229 (class 1259 OID 16471)
-- Name: clientes; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.clientes (
                                 id integer NOT NULL,
                                 nombre character varying(120) NOT NULL,
                                 ci character varying(30) NOT NULL,
                                 telefono character varying(20) DEFAULT ''::character varying NOT NULL,
                                 deuda numeric DEFAULT 0 NOT NULL,
                                 fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                 fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                 CONSTRAINT clientes_deuda_check CHECK ((deuda >= (0)::numeric))
);


ALTER TABLE public.clientes OWNER TO username;

--
-- TOC entry 230 (class 1259 OID 16487)
-- Name: clientes_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.clientes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.clientes_id_seq OWNER TO username;

--
-- TOC entry 3737 (class 0 OID 0)
-- Dependencies: 230
-- Name: clientes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.clientes_id_seq OWNED BY public.clientes.id;


--
-- TOC entry 231 (class 1259 OID 16488)
-- Name: controladores; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.controladores (
                                      id integer NOT NULL,
                                      nombre character varying(100) NOT NULL,
                                      activo boolean DEFAULT true NOT NULL,
                                      fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                      fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.controladores OWNER TO username;

--
-- TOC entry 232 (class 1259 OID 16499)
-- Name: controladores_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.controladores_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.controladores_id_seq OWNER TO username;

--
-- TOC entry 3738 (class 0 OID 0)
-- Dependencies: 232
-- Name: controladores_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.controladores_id_seq OWNED BY public.controladores.id;


--
-- TOC entry 233 (class 1259 OID 16500)
-- Name: detalle_venta; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.detalle_venta (
                                      id integer NOT NULL,
                                      venta_id integer NOT NULL,
                                      producto_id integer NOT NULL,
                                      inventario_id integer NOT NULL,
                                      cantidad integer NOT NULL,
                                      precio_unitario numeric NOT NULL,
                                      fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                      fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                      CONSTRAINT detalle_venta_cantidad_check CHECK ((cantidad >= 0)),
                                      CONSTRAINT detalle_venta_precio_unitario_check CHECK ((precio_unitario >= (0)::numeric))
);


ALTER TABLE public.detalle_venta OWNER TO username;

--
-- TOC entry 234 (class 1259 OID 16515)
-- Name: detalle_venta_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.detalle_venta_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.detalle_venta_id_seq OWNER TO username;

--
-- TOC entry 3739 (class 0 OID 0)
-- Dependencies: 234
-- Name: detalle_venta_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.detalle_venta_id_seq OWNED BY public.detalle_venta.id;


--
-- TOC entry 235 (class 1259 OID 16516)
-- Name: inventarios; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.inventarios (
                                    id integer NOT NULL,
                                    producto_id integer NOT NULL,
                                    proveedor_id integer NOT NULL,
                                    costo_unitario numeric NOT NULL,
                                    cantidad_inicial integer NOT NULL,
                                    cantidad_disponible integer NOT NULL,
                                    fecha_vencimiento timestamp with time zone NOT NULL,
                                    fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                    fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                    CONSTRAINT inventarios_cantidad_disponible_check CHECK ((cantidad_disponible >= 0)),
                                    CONSTRAINT inventarios_cantidad_inicial_check CHECK ((cantidad_inicial >= 0)),
                                    CONSTRAINT inventarios_costo_unitario_check CHECK ((costo_unitario >= (0)::numeric))
);


ALTER TABLE public.inventarios OWNER TO username;

--
-- TOC entry 236 (class 1259 OID 16532)
-- Name: inventarios_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.inventarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inventarios_id_seq OWNER TO username;

--
-- TOC entry 3740 (class 0 OID 0)
-- Dependencies: 236
-- Name: inventarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.inventarios_id_seq OWNED BY public.inventarios.id;


--
-- TOC entry 237 (class 1259 OID 16533)
-- Name: metodos; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.metodos (
                                id integer NOT NULL,
                                codigo integer NOT NULL,
                                controlador_id integer NOT NULL,
                                nombre character varying(100) NOT NULL,
                                activo boolean DEFAULT true NOT NULL,
                                fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.metodos OWNER TO username;

--
-- TOC entry 238 (class 1259 OID 16546)
-- Name: metodos_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.metodos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.metodos_id_seq OWNER TO username;

--
-- TOC entry 3741 (class 0 OID 0)
-- Dependencies: 238
-- Name: metodos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.metodos_id_seq OWNED BY public.metodos.id;


--
-- TOC entry 239 (class 1259 OID 16547)
-- Name: movimientos_caja; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.movimientos_caja (
                                         id integer NOT NULL,
                                         caja_session_id integer NOT NULL,
                                         tipo character varying(20) NOT NULL,
                                         monto numeric NOT NULL,
                                         descripcion text,
                                         fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                         fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                         CONSTRAINT movimientos_caja_monto_check CHECK ((monto >= (0)::numeric)),
                                         CONSTRAINT movimientos_caja_tipo_check CHECK (((tipo)::text = ANY ((ARRAY['Ingreso'::character varying, 'Egreso'::character varying, 'Deposito'::character varying])::text[])))
);


ALTER TABLE public.movimientos_caja OWNER TO username;

--
-- TOC entry 240 (class 1259 OID 16561)
-- Name: movimientos_caja_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.movimientos_caja_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.movimientos_caja_id_seq OWNER TO username;

--
-- TOC entry 3742 (class 0 OID 0)
-- Dependencies: 240
-- Name: movimientos_caja_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.movimientos_caja_id_seq OWNED BY public.movimientos_caja.id;


--
-- TOC entry 241 (class 1259 OID 16562)
-- Name: productos; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.productos (
                                  id integer NOT NULL,
                                  categoria_id integer NOT NULL,
                                  nombre character varying(100) NOT NULL,
                                  descripcion text,
                                  precio_venta numeric NOT NULL,
                                  fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                  fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                  CONSTRAINT productos_precio_venta_check CHECK ((precio_venta >= (0)::numeric))
);


ALTER TABLE public.productos OWNER TO username;

--
-- TOC entry 242 (class 1259 OID 16575)
-- Name: productos_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.productos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.productos_id_seq OWNER TO username;

--
-- TOC entry 3743 (class 0 OID 0)
-- Dependencies: 242
-- Name: productos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.productos_id_seq OWNED BY public.productos.id;


--
-- TOC entry 243 (class 1259 OID 16576)
-- Name: proveedores; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.proveedores (
                                    id integer NOT NULL,
                                    nombre character varying(120) NOT NULL,
                                    ci character varying(30) NOT NULL,
                                    fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
                                    fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.proveedores OWNER TO username;

--
-- TOC entry 244 (class 1259 OID 16584)
-- Name: proveedores_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.proveedores_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proveedores_id_seq OWNER TO username;

--
-- TOC entry 3744 (class 0 OID 0)
-- Dependencies: 244
-- Name: proveedores_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.proveedores_id_seq OWNED BY public.proveedores.id;


--
-- TOC entry 245 (class 1259 OID 16585)
-- Name: roles; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.roles (
                              id integer NOT NULL,
                              nombre character varying(100) NOT NULL,
                              fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                              fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.roles OWNER TO username;

--
-- TOC entry 246 (class 1259 OID 16594)
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO username;

--
-- TOC entry 3745 (class 0 OID 0)
-- Dependencies: 246
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- TOC entry 247 (class 1259 OID 16595)
-- Name: usuarios; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.usuarios (
                                 id integer NOT NULL,
                                 rol_id integer NOT NULL,
                                 nombre character varying(100) NOT NULL,
                                 email character varying(100) NOT NULL,
                                 password character varying(255) NOT NULL,
                                 activo boolean DEFAULT false NOT NULL,
                                 baneado boolean DEFAULT false NOT NULL,
                                 fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                 fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.usuarios OWNER TO username;

--
-- TOC entry 248 (class 1259 OID 16611)
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuarios_id_seq OWNER TO username;

--
-- TOC entry 3746 (class 0 OID 0)
-- Dependencies: 248
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- TOC entry 249 (class 1259 OID 16612)
-- Name: ventas; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.ventas (
                               id integer NOT NULL,
                               cliente_id integer NOT NULL,
                               usuario_id integer NOT NULL,
                               caja_session_id integer NOT NULL,
                               total numeric DEFAULT 0 NOT NULL,
                               metodo_pago character varying(20),
                               estado character varying(20) DEFAULT 'Borrador'::character varying NOT NULL,
                               fecha timestamp with time zone NOT NULL,
                               fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                               fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                               CONSTRAINT ventas_estado_check CHECK (((estado)::text = ANY ((ARRAY['Borrador'::character varying, 'Completada'::character varying, 'Anulada'::character varying])::text[]))),
                               CONSTRAINT ventas_metodo_pago_check CHECK (((metodo_pago)::text = ANY ((ARRAY['Efectivo'::character varying, 'QR'::character varying, 'Tarjeta'::character varying, 'Deuda'::character varying])::text[]))),
                               CONSTRAINT ventas_total_check CHECK ((total >= (0)::numeric))
);


ALTER TABLE public.ventas OWNER TO username;

--
-- TOC entry 250 (class 1259 OID 16632)
-- Name: ventas_anuladas; Type: TABLE; Schema: public; Owner: username
--

CREATE TABLE public.ventas_anuladas (
                                        id integer NOT NULL,
                                        venta_id integer NOT NULL,
                                        usuario_anulador_id integer NOT NULL,
                                        motivo text NOT NULL,
                                        fecha_creacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                                        fecha_actualizacion timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.ventas_anuladas OWNER TO username;

--
-- TOC entry 251 (class 1259 OID 16645)
-- Name: ventas_anuladas_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.ventas_anuladas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ventas_anuladas_id_seq OWNER TO username;

--
-- TOC entry 3747 (class 0 OID 0)
-- Dependencies: 251
-- Name: ventas_anuladas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.ventas_anuladas_id_seq OWNED BY public.ventas_anuladas.id;


--
-- TOC entry 252 (class 1259 OID 16646)
-- Name: ventas_id_seq; Type: SEQUENCE; Schema: public; Owner: username
--

CREATE SEQUENCE public.ventas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ventas_id_seq OWNER TO username;

--
-- TOC entry 3748 (class 0 OID 0)
-- Dependencies: 252
-- Name: ventas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: username
--

ALTER SEQUENCE public.ventas_id_seq OWNED BY public.ventas.id;


--
-- TOC entry 3353 (class 2604 OID 16647)
-- Name: auditoria id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.auditoria ALTER COLUMN id SET DEFAULT nextval('public.auditoria_id_seq'::regclass);


--
-- TOC entry 3356 (class 2604 OID 16648)
-- Name: caja id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.caja ALTER COLUMN id SET DEFAULT nextval('public.caja_id_seq'::regclass);


--
-- TOC entry 3359 (class 2604 OID 16649)
-- Name: caja_session id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.caja_session ALTER COLUMN id SET DEFAULT nextval('public.caja_session_id_seq'::regclass);


--
-- TOC entry 3368 (class 2604 OID 16650)
-- Name: categorias id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.categorias ALTER COLUMN id SET DEFAULT nextval('public.categorias_id_seq'::regclass);


--
-- TOC entry 3371 (class 2604 OID 16651)
-- Name: cliente_abono id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.cliente_abono ALTER COLUMN id SET DEFAULT nextval('public.cliente_abono_id_seq'::regclass);


--
-- TOC entry 3375 (class 2604 OID 16652)
-- Name: clientes id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.clientes ALTER COLUMN id SET DEFAULT nextval('public.clientes_id_seq'::regclass);


--
-- TOC entry 3380 (class 2604 OID 16653)
-- Name: controladores id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.controladores ALTER COLUMN id SET DEFAULT nextval('public.controladores_id_seq'::regclass);


--
-- TOC entry 3384 (class 2604 OID 16654)
-- Name: detalle_venta id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.detalle_venta ALTER COLUMN id SET DEFAULT nextval('public.detalle_venta_id_seq'::regclass);


--
-- TOC entry 3387 (class 2604 OID 16655)
-- Name: inventarios id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.inventarios ALTER COLUMN id SET DEFAULT nextval('public.inventarios_id_seq'::regclass);


--
-- TOC entry 3390 (class 2604 OID 16656)
-- Name: metodos id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.metodos ALTER COLUMN id SET DEFAULT nextval('public.metodos_id_seq'::regclass);


--
-- TOC entry 3394 (class 2604 OID 16657)
-- Name: movimientos_caja id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.movimientos_caja ALTER COLUMN id SET DEFAULT nextval('public.movimientos_caja_id_seq'::regclass);


--
-- TOC entry 3397 (class 2604 OID 16658)
-- Name: productos id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.productos ALTER COLUMN id SET DEFAULT nextval('public.productos_id_seq'::regclass);


--
-- TOC entry 3400 (class 2604 OID 16659)
-- Name: proveedores id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.proveedores ALTER COLUMN id SET DEFAULT nextval('public.proveedores_id_seq'::regclass);


--
-- TOC entry 3403 (class 2604 OID 16660)
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- TOC entry 3406 (class 2604 OID 16661)
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- TOC entry 3411 (class 2604 OID 16662)
-- Name: ventas id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas ALTER COLUMN id SET DEFAULT nextval('public.ventas_id_seq'::regclass);


--
-- TOC entry 3416 (class 2604 OID 16663)
-- Name: ventas_anuladas id; Type: DEFAULT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas_anuladas ALTER COLUMN id SET DEFAULT nextval('public.ventas_anuladas_id_seq'::regclass);


--
-- TOC entry 3452 (class 2606 OID 16665)
-- Name: categorias UK_categorias_nombre; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT "UK_categorias_nombre" UNIQUE (nombre);


--
-- TOC entry 3459 (class 2606 OID 16667)
-- Name: clientes UK_clientes_ci; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.clientes
    ADD CONSTRAINT "UK_clientes_ci" UNIQUE (ci);


--
-- TOC entry 3489 (class 2606 OID 16669)
-- Name: roles UK_roles_nombre; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT "UK_roles_nombre" UNIQUE (nombre);


--
-- TOC entry 3493 (class 2606 OID 16671)
-- Name: usuarios UK_usuarios_nombre; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT "UK_usuarios_nombre" UNIQUE (nombre);


--
-- TOC entry 3440 (class 2606 OID 16673)
-- Name: auditoria auditoria_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.auditoria
    ADD CONSTRAINT auditoria_pkey PRIMARY KEY (id);


--
-- TOC entry 3445 (class 2606 OID 16675)
-- Name: caja caja_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.caja
    ADD CONSTRAINT caja_pkey PRIMARY KEY (id);


--
-- TOC entry 3448 (class 2606 OID 16677)
-- Name: caja_session caja_session_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.caja_session
    ADD CONSTRAINT caja_session_pkey PRIMARY KEY (id);


--
-- TOC entry 3454 (class 2606 OID 16679)
-- Name: categorias categorias_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT categorias_pkey PRIMARY KEY (id);


--
-- TOC entry 3456 (class 2606 OID 16681)
-- Name: cliente_abono cliente_abono_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.cliente_abono
    ADD CONSTRAINT cliente_abono_pkey PRIMARY KEY (id);


--
-- TOC entry 3461 (class 2606 OID 16683)
-- Name: clientes clientes_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.clientes
    ADD CONSTRAINT clientes_pkey PRIMARY KEY (id);


--
-- TOC entry 3463 (class 2606 OID 16685)
-- Name: controladores controladores_nombre_key; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.controladores
    ADD CONSTRAINT controladores_nombre_key UNIQUE (nombre);


--
-- TOC entry 3465 (class 2606 OID 16687)
-- Name: controladores controladores_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.controladores
    ADD CONSTRAINT controladores_pkey PRIMARY KEY (id);


--
-- TOC entry 3467 (class 2606 OID 16689)
-- Name: detalle_venta detalle_venta_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.detalle_venta
    ADD CONSTRAINT detalle_venta_pkey PRIMARY KEY (id);


--
-- TOC entry 3474 (class 2606 OID 16691)
-- Name: inventarios inventarios_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.inventarios
    ADD CONSTRAINT inventarios_pkey PRIMARY KEY (id);


--
-- TOC entry 3477 (class 2606 OID 16693)
-- Name: metodos metodos_codigo_key; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.metodos
    ADD CONSTRAINT metodos_codigo_key UNIQUE (codigo);


--
-- TOC entry 3479 (class 2606 OID 16695)
-- Name: metodos metodos_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.metodos
    ADD CONSTRAINT metodos_pkey PRIMARY KEY (id);


--
-- TOC entry 3482 (class 2606 OID 16697)
-- Name: movimientos_caja movimientos_caja_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.movimientos_caja
    ADD CONSTRAINT movimientos_caja_pkey PRIMARY KEY (id);


--
-- TOC entry 3485 (class 2606 OID 16699)
-- Name: productos productos_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.productos
    ADD CONSTRAINT productos_pkey PRIMARY KEY (id);


--
-- TOC entry 3487 (class 2606 OID 16701)
-- Name: proveedores proveedores_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.proveedores
    ADD CONSTRAINT proveedores_pkey PRIMARY KEY (id);


--
-- TOC entry 3491 (class 2606 OID 16703)
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- TOC entry 3506 (class 2606 OID 16709)
-- Name: ventas_anuladas uq_ventas_anuladas_venta_id; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas_anuladas
    ADD CONSTRAINT uq_ventas_anuladas_venta_id UNIQUE (venta_id);


--
-- TOC entry 3496 (class 2606 OID 16705)
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- TOC entry 3508 (class 2606 OID 16707)
-- Name: ventas_anuladas ventas_anuladas_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas_anuladas
    ADD CONSTRAINT ventas_anuladas_pkey PRIMARY KEY (id);


--
-- TOC entry 3502 (class 2606 OID 16711)
-- Name: ventas ventas_pkey; Type: CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas
    ADD CONSTRAINT ventas_pkey PRIMARY KEY (id);


--
-- TOC entry 3441 (class 1259 OID 24995)
-- Name: idx_auditoria_fecha_creacion; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_auditoria_fecha_creacion ON public.auditoria USING btree (fecha_creacion DESC) WITH (deduplicate_items='false');


--
-- TOC entry 3442 (class 1259 OID 16714)
-- Name: idx_auditoria_metodo_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_auditoria_metodo_id ON public.auditoria USING btree (metodo_id);


--
-- TOC entry 3443 (class 1259 OID 16713)
-- Name: idx_auditoria_usuario_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_auditoria_usuario_id ON public.auditoria USING btree (usuario_id);


--
-- TOC entry 3449 (class 1259 OID 16715)
-- Name: idx_caja_session_usuario_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_caja_session_usuario_id ON public.caja_session USING btree (usuario_id);


--
-- TOC entry 3446 (class 1259 OID 16716)
-- Name: idx_caja_usuario_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_caja_usuario_id ON public.caja USING btree (usuario_id);


--
-- TOC entry 3457 (class 1259 OID 16717)
-- Name: idx_cliente_abono_cliente_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_cliente_abono_cliente_id ON public.cliente_abono USING btree (cliente_id);


--
-- TOC entry 3468 (class 1259 OID 16720)
-- Name: idx_detalle_venta_inventario_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_detalle_venta_inventario_id ON public.detalle_venta USING btree (inventario_id);


--
-- TOC entry 3469 (class 1259 OID 16719)
-- Name: idx_detalle_venta_producto_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_detalle_venta_producto_id ON public.detalle_venta USING btree (producto_id);


--
-- TOC entry 3470 (class 1259 OID 16718)
-- Name: idx_detalle_venta_venta_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_detalle_venta_venta_id ON public.detalle_venta USING btree (venta_id);


--
-- TOC entry 3471 (class 1259 OID 16721)
-- Name: idx_inventarios_producto_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_inventarios_producto_id ON public.inventarios USING btree (producto_id);


--
-- TOC entry 3472 (class 1259 OID 16722)
-- Name: idx_inventarios_proveedor_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_inventarios_proveedor_id ON public.inventarios USING btree (proveedor_id);


--
-- TOC entry 3475 (class 1259 OID 16723)
-- Name: idx_metodos_controlador_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_metodos_controlador_id ON public.metodos USING btree (controlador_id);


--
-- TOC entry 3480 (class 1259 OID 16724)
-- Name: idx_movimientos_caja_caja_session_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_movimientos_caja_caja_session_id ON public.movimientos_caja USING btree (caja_session_id);


--
-- TOC entry 3483 (class 1259 OID 16725)
-- Name: idx_productos_categoria_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_productos_categoria_id ON public.productos USING btree (categoria_id);


--
-- TOC entry 3450 (class 1259 OID 16712)
-- Name: idx_unica_caja_abierta_por_caja; Type: INDEX; Schema: public; Owner: username
--

CREATE UNIQUE INDEX idx_unica_caja_abierta_por_caja ON public.caja_session USING btree (caja_id, estado) WHERE ((estado)::text = 'Abierto'::text);


--
-- TOC entry 3494 (class 1259 OID 16726)
-- Name: idx_usuarios_rol_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_usuarios_rol_id ON public.usuarios USING btree (rol_id);


--
-- TOC entry 3503 (class 1259 OID 16731)
-- Name: idx_ventas_anuladas_usuario_anulador_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_ventas_anuladas_usuario_anulador_id ON public.ventas_anuladas USING btree (usuario_anulador_id);


--
-- TOC entry 3504 (class 1259 OID 16730)
-- Name: idx_ventas_anuladas_venta_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_ventas_anuladas_venta_id ON public.ventas_anuladas USING btree (venta_id);


--
-- TOC entry 3497 (class 1259 OID 16729)
-- Name: idx_ventas_caja_session_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_ventas_caja_session_id ON public.ventas USING btree (caja_session_id);


--
-- TOC entry 3498 (class 1259 OID 16727)
-- Name: idx_ventas_cliente_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_ventas_cliente_id ON public.ventas USING btree (cliente_id);


--
-- TOC entry 3499 (class 1259 OID 24994)
-- Name: idx_ventas_fecha; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_ventas_fecha ON public.ventas USING btree (fecha DESC) WITH (deduplicate_items='false');

CREATE INDEX idx_ventas_estado_fecha ON public.ventas USING btree (estado, fecha DESC);


--
-- TOC entry 3500 (class 1259 OID 16728)
-- Name: idx_ventas_usuario_id; Type: INDEX; Schema: public; Owner: username
--

CREATE INDEX idx_ventas_usuario_id ON public.ventas USING btree (usuario_id);


CREATE FUNCTION public.trigger_set_fecha_actualizacion() RETURNS trigger
    LANGUAGE plpgsql
AS $$BEGIN
    NEW.fecha_actualizacion = NOW();
    return NEW;
END;$$;


--
-- TOC entry 3529 (class 2620 OID 16732)
-- Name: auditoria trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.auditoria FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3530 (class 2620 OID 16733)
-- Name: caja trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.caja FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3531 (class 2620 OID 16734)
-- Name: caja_session trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.caja_session FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3532 (class 2620 OID 16735)
-- Name: categorias trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.categorias FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3533 (class 2620 OID 16736)
-- Name: cliente_abono trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.cliente_abono FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3534 (class 2620 OID 16737)
-- Name: clientes trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.clientes FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3535 (class 2620 OID 16738)
-- Name: controladores trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.controladores FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3536 (class 2620 OID 16739)
-- Name: detalle_venta trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.detalle_venta FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3537 (class 2620 OID 16740)
-- Name: inventarios trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.inventarios FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3538 (class 2620 OID 16741)
-- Name: movimientos_caja trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.movimientos_caja FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3539 (class 2620 OID 16742)
-- Name: productos trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.productos FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3540 (class 2620 OID 16743)
-- Name: proveedores trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.proveedores FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3541 (class 2620 OID 16744)
-- Name: roles trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.roles FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3542 (class 2620 OID 16745)
-- Name: usuarios trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.usuarios FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3543 (class 2620 OID 16746)
-- Name: ventas trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.ventas FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3544 (class 2620 OID 16747)
-- Name: ventas_anuladas trigger_set_fecha_actualizacion; Type: TRIGGER; Schema: public; Owner: username
--

CREATE TRIGGER trigger_set_fecha_actualizacion BEFORE UPDATE ON public.ventas_anuladas FOR EACH ROW EXECUTE FUNCTION public.trigger_set_fecha_actualizacion();


--
-- TOC entry 3509 (class 2606 OID 16748)
-- Name: auditoria auditoria_metodo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.auditoria
    ADD CONSTRAINT auditoria_metodo_id_fkey FOREIGN KEY (metodo_id) REFERENCES public.metodos(codigo);


--
-- TOC entry 3510 (class 2606 OID 16753)
-- Name: auditoria auditoria_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.auditoria
    ADD CONSTRAINT auditoria_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id);


--
-- TOC entry 3512 (class 2606 OID 16758)
-- Name: caja_session caja_session_caja_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.caja_session
    ADD CONSTRAINT caja_session_caja_id_fkey FOREIGN KEY (caja_id) REFERENCES public.caja(id);


--
-- TOC entry 3513 (class 2606 OID 16763)
-- Name: caja_session caja_session_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.caja_session
    ADD CONSTRAINT caja_session_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id);


--
-- TOC entry 3511 (class 2606 OID 16768)
-- Name: caja caja_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.caja
    ADD CONSTRAINT caja_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id);


--
-- TOC entry 3514 (class 2606 OID 16773)
-- Name: cliente_abono cliente_abono_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.cliente_abono
    ADD CONSTRAINT cliente_abono_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.clientes(id);


--
-- TOC entry 3515 (class 2606 OID 16778)
-- Name: detalle_venta detalle_venta_inventario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.detalle_venta
    ADD CONSTRAINT detalle_venta_inventario_id_fkey FOREIGN KEY (inventario_id) REFERENCES public.inventarios(id);


--
-- TOC entry 3516 (class 2606 OID 16783)
-- Name: detalle_venta detalle_venta_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.detalle_venta
    ADD CONSTRAINT detalle_venta_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.productos(id);


--
-- TOC entry 3517 (class 2606 OID 16788)
-- Name: detalle_venta detalle_venta_venta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.detalle_venta
    ADD CONSTRAINT detalle_venta_venta_id_fkey FOREIGN KEY (venta_id) REFERENCES public.ventas(id);


--
-- TOC entry 3518 (class 2606 OID 16793)
-- Name: inventarios inventarios_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.inventarios
    ADD CONSTRAINT inventarios_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.productos(id);


--
-- TOC entry 3519 (class 2606 OID 16798)
-- Name: inventarios inventarios_proveedor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.inventarios
    ADD CONSTRAINT inventarios_proveedor_id_fkey FOREIGN KEY (proveedor_id) REFERENCES public.proveedores(id);


--
-- TOC entry 3520 (class 2606 OID 16803)
-- Name: metodos metodos_controlador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.metodos
    ADD CONSTRAINT metodos_controlador_id_fkey FOREIGN KEY (controlador_id) REFERENCES public.controladores(id);


--
-- TOC entry 3521 (class 2606 OID 16808)
-- Name: movimientos_caja movimientos_caja_caja_session_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.movimientos_caja
    ADD CONSTRAINT movimientos_caja_caja_session_id_fkey FOREIGN KEY (caja_session_id) REFERENCES public.caja_session(id);


--
-- TOC entry 3522 (class 2606 OID 16813)
-- Name: productos productos_categoria_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.productos
    ADD CONSTRAINT productos_categoria_id_fkey FOREIGN KEY (categoria_id) REFERENCES public.categorias(id);


--
-- TOC entry 3523 (class 2606 OID 16818)
-- Name: usuarios usuarios_rol_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_rol_id_fkey FOREIGN KEY (rol_id) REFERENCES public.roles(id);


--
-- TOC entry 3527 (class 2606 OID 16823)
-- Name: ventas_anuladas ventas_anuladas_usuario_anulador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas_anuladas
    ADD CONSTRAINT ventas_anuladas_usuario_anulador_id_fkey FOREIGN KEY (usuario_anulador_id) REFERENCES public.usuarios(id);


--
-- TOC entry 3528 (class 2606 OID 16828)
-- Name: ventas_anuladas ventas_anuladas_venta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas_anuladas
    ADD CONSTRAINT ventas_anuladas_venta_id_fkey FOREIGN KEY (venta_id) REFERENCES public.ventas(id);


--
-- TOC entry 3524 (class 2606 OID 16833)
-- Name: ventas ventas_caja_session_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas
    ADD CONSTRAINT ventas_caja_session_id_fkey FOREIGN KEY (caja_session_id) REFERENCES public.caja_session(id);


--
-- TOC entry 3525 (class 2606 OID 16838)
-- Name: ventas ventas_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas
    ADD CONSTRAINT ventas_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.clientes(id);


--
-- TOC entry 3526 (class 2606 OID 16843)
-- Name: ventas ventas_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: username
--

ALTER TABLE ONLY public.ventas
    ADD CONSTRAINT ventas_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id);


-- Completed on 2026-11-25 13:27:35

--
-- PostgreSQL database dump complete
--

\unrestrict kjCYH1YrhK6GxkQjeyH1L9Lac5VwZYZHDDTyf2ibWWew5MiUSTtCtWfLi6063JO

