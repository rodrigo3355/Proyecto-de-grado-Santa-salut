
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../context/AuthContext";
import VentaSearch from "../components/VentaSearch";
import VentaTable from "../components/VentaTable";
import VentaPago from "../components/VentaPago";
import TicketModal from "../components/TicketModal";

import {
  getProductosDisponibles,
  getInventarios
} from "../../../services/inventarioService";

import { getClientes } from "../../../services/clienteService";

import {
  createVentaBorrador,
  addDetalleVenta,
  confirmarVenta,
  anularVenta
} from "../../../services/ventaService";

import {
  getCajaActiva,
  createCajaSession,
  ensureCajaPrincipal
} from "../../../services/cajaService";

import { useToast } from "../../../components/ui/ToastContainer";

// Obtener la fecha en formato YYYY-MM-DD
const obtenerFechaClave = (fecha) => {
  if (!fecha) return null;
  return String(fecha).slice(0, 10);
};

// Calcular días restantes hasta el vencimiento
const diasParaVencer = (fecha) => {
  const fechaClave = obtenerFechaClave(fecha);

  if (!fechaClave) return null;

  const [anio, mes, dia] = fechaClave.split("-").map(Number);

  if (!anio || !mes || !dia) return null;

  const vencimiento = new Date(anio, mes - 1, dia);
  const hoy = new Date();

  hoy.setHours(0, 0, 0, 0);

  const diferencia = vencimiento.getTime() - hoy.getTime();

  return Math.floor(diferencia / (1000 * 60 * 60 * 24));
};

// Agrupar productos y recuperar sus lotes
const agruparProductos = (productos, inventarios) => {
  const agrupados = new Map();

  productos.forEach((producto) => {
    const productoId = Number(producto.productoId);
    const nombre = String(producto.nombre || "").trim();
    const fecha = obtenerFechaClave(producto.fechaVencimiento);

    if (!productoId || !nombre || !fecha) return;

    // Excluir vencidos y productos que vencen en 5 días o menos
    const dias = diasParaVencer(fecha);

    if (dias === null || dias <= 5) return;

    // Buscar los lotes correspondientes
    const lotesEncontrados = inventarios.filter((inventario) => {
      const mismoNombre =
        String(inventario.nombre || "").trim().toLowerCase() ===
        nombre.toLowerCase();

      const mismaFecha =
        obtenerFechaClave(inventario.fechaVencimiento) === fecha;

      return (
        mismoNombre &&
        mismaFecha &&
        Number(inventario.cantidadDisponible) > 0
      );
    });

    if (lotesEncontrados.length === 0) return;

    if (!agrupados.has(productoId)) {
      agrupados.set(productoId, {
        productoId,
        nombre,
        precioVenta: Number(producto.precioVenta),
        lotes: []
      });
    }

    const productoAgrupado = agrupados.get(productoId);

    lotesEncontrados.forEach((inventario) => {
      const inventarioId = Number(inventario.id);

      if (!inventarioId) return;

      const yaExiste = productoAgrupado.lotes.some(
        (lote) => lote.inventarioId === inventarioId
      );

      if (yaExiste) return;

      productoAgrupado.lotes.push({
        inventarioId,
        fechaVencimiento: inventario.fechaVencimiento,
        cantidadDisponible: Number(inventario.cantidadDisponible)
      });
    });
  });

  return Array.from(agrupados.values())
    .map((producto) => {
      const lotes = producto.lotes.sort((a, b) => {
        return (
          new Date(a.fechaVencimiento).getTime() -
          new Date(b.fechaVencimiento).getTime()
        );
      });

      const cantidadDisponible = lotes.reduce(
        (total, lote) => total + lote.cantidadDisponible,
        0
      );

      return {
        ...producto,
        lotes,
        cantidadDisponible
      };
    })
    .filter((producto) => producto.cantidadDisponible > 0);
};

const Ventas = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [productosCatalogo, setProductosCatalogo] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [ventaActual, setVentaActual] = useState([]);

  const [metodoPago, setMetodoPago] = useState("Efectivo");
  const [cliente, setCliente] = useState(null);
  const [clienteGeneral, setClienteGeneral] = useState(null);

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [cajaSessionId, setCajaSessionId] = useState(null);
  const [cajaAbierta, setCajaAbierta] = useState(false);
  const [cargandoCaja, setCargandoCaja] = useState(true);

  const [montoRecibido, setMontoRecibido] = useState("");
  const [cambio, setCambio] = useState(0);

  const [showAperturaCaja, setShowAperturaCaja] = useState(false);
  const [montoApertura, setMontoApertura] = useState("");

  const verificarCaja = useCallback(async () => {
    setCargandoCaja(true);

    try {
      const caja = await getCajaActiva();

      if (caja) {
        setCajaSessionId(caja.id);
        setCajaAbierta(true);
        setError(null);
      } else {
        setCajaSessionId(null);
        setCajaAbierta(false);
        setShowAperturaCaja(true);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargandoCaja(false);
    }
  }, []);

  const cargarDatos = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      const [productos, inventarios, clientesData] = await Promise.all([
        getProductosDisponibles(),
        getInventarios(),
        getClientes()
      ]);

      const catalogo = agruparProductos(
        Array.isArray(productos) ? productos : [],
        Array.isArray(inventarios) ? inventarios : []
      );

      setProductosCatalogo(catalogo);

      setClientes(
        Array.isArray(clientesData) ? clientesData : []
      );

      const generalId = Number(import.meta.env.VITE_CLIENTE_GENERAL_ID);

      const general =
        Number.isInteger(generalId) && generalId > 0
          ? clientesData.find((c) => c.id === generalId)
          : null;

      setClienteGeneral(general || null);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      await verificarCaja();
      await cargarDatos();
    };

    init();
  }, [verificarCaja, cargarDatos]);

  const abrirCaja = async () => {
    const monto = parseFloat(montoApertura);

    if (isNaN(monto) || monto < 0) {
      showToast("Ingrese un monto inicial válido", "warning");
      return;
    }

    try {
      const caja = await ensureCajaPrincipal();

      await createCajaSession({
        cajaId: caja.id,
        montoInicial: monto,
        fechaApertura: new Date().toISOString()
      });

      showToast("Caja abierta correctamente", "success");
      setShowAperturaCaja(false);

      await verificarCaja();

    } catch (err) {
      showToast("Error al abrir caja: " + err.message, "error");
    }
  };

  // Agregar producto agrupado al carrito
  const agregarProducto = (producto) => {
    const productoId = Number(producto.productoId);
    const precio = Number(producto.precioVenta);

    if (!productoId) {
      showToast("El producto no tiene un ID válido", "warning");
      return;
    }

    const lotes = (producto.lotes || []).filter(
      (lote) =>
        Number(lote.inventarioId) > 0 &&
        Number(lote.cantidadDisponible) > 0
    );

    const stockTotal = lotes.reduce(
      (total, lote) => total + Number(lote.cantidadDisponible),
      0
    );

    if (lotes.length === 0 || stockTotal <= 0) {
      showToast("Este producto no tiene stock disponible", "warning");
      return;
    }

    const existente = ventaActual.find(
      (p) => p.productoId === productoId
    );

    if (existente) {
      const cantidadActual = Number(existente.cantidad || 0);

      if (cantidadActual + 1 > existente.cantidadDisponible) {
        showToast("Stock insuficiente", "warning");
        return;
      }

      setVentaActual((actual) =>
        actual.map((p) =>
          p.productoId === productoId
            ? {
                ...p,
                cantidad: cantidadActual + 1,
                lotes,
                cantidadDisponible: stockTotal
              }
            : p
        )
      );

    } else {
      setVentaActual((actual) => [
        ...actual,
        {
          productoId,
          nombre: producto.nombre,
          precio,
          cantidad: 1,
          cantidadDisponible: stockTotal,
          lotes
        }
      ]);
    }
  };

  // Editar cantidad por producto
  const editarCantidad = (id, nuevaCantidad) => {
    if (nuevaCantidad === "") {
      setVentaActual((actual) =>
        actual.map((p) =>
          p.productoId === id ? { ...p, cantidad: "" } : p
        )
      );
      return;
    }

    const cantidad = Number(nuevaCantidad);

    const item = ventaActual.find(
      (p) => p.productoId === id
    );

    if (
      !Number.isInteger(cantidad) ||
      cantidad < 1 ||
      (item && cantidad > Number(item.cantidadDisponible))
    ) {
      return;
    }

    setVentaActual((actual) =>
      actual.map((p) =>
        p.productoId === id ? { ...p, cantidad } : p
      )
    );
  };

  // Editar precio unitario por producto
  const editarPrecio = (id, nuevoPrecio) => {
    setVentaActual((actual) =>
      actual.map((p) =>
        p.productoId === id ? { ...p, precio: nuevoPrecio } : p
      )
    );
  };

  // Eliminar producto del carrito
  const eliminarProducto = (id) => {
    setVentaActual((actual) =>
      actual.filter((p) => p.productoId !== id)
    );
  };

  const calcularTotal = () =>
    ventaActual.reduce(
      (sum, p) => sum + Number(p.precio) * Number(p.cantidad || 0),
      0
    );

  const finalizarVenta = async () => {
    if (ventaActual.length === 0) {
      showToast("No hay productos en la venta", "warning");
      return;
    }

    // Validar cantidades
    if (
      ventaActual.some(
        (item) =>
          item.cantidad === "" ||
          !Number.isInteger(Number(item.cantidad)) ||
          Number(item.cantidad) < 1 ||
          Number(item.cantidad) > Number(item.cantidadDisponible)
      )
    ) {
      showToast(
        "Revise las cantidades: deben ser enteras y no superar el stock",
        "warning"
      );
      return;
    }

    // Validar precios unitarios
    if (
      ventaActual.some(
        (item) =>
          item.precio === "" ||
          !Number.isFinite(Number(item.precio)) ||
          Number(item.precio) < 0
      )
    ) {
      showToast(
        "Revise los precios: deben ser números válidos y no negativos",
        "warning"
      );
      return;
    }

    if (metodoPago === "Deuda" && !cliente) {
      showToast("Seleccione un cliente para la deuda", "warning");
      return;
    }

    const total = calcularTotal();
    const recibido = parseFloat(montoRecibido);

    if (
      metodoPago === "Efectivo" &&
      (isNaN(recibido) || recibido < total)
    ) {
      showToast(
        "El monto recibido debe ser mayor o igual al total",
        "warning"
      );
      return;
    }

    const cambioCalc =
      metodoPago === "Efectivo" ? recibido - total : 0;

    setCambio(cambioCalc);

    let caja;

    try {
      caja = await getCajaActiva();
    } catch (err) {
      showToast("No se pudo verificar la caja: " + err.message, "error");
      return;
    }

    if (!caja) {
      showToast(
        "La caja se ha cerrado. Debe abrir una caja para vender.",
        "warning"
      );

      await verificarCaja();
      return;
    }

    if (!cajaSessionId) {
      showToast("No hay una caja abierta", "warning");
      return;
    }

    if (metodoPago !== "Deuda" && !clienteGeneral) {
      showToast(
        "Configure el cliente general o seleccione un cliente",
        "warning"
      );
      return;
    }

    let clienteId = clienteGeneral?.id;

    if (metodoPago === "Deuda" && cliente) {
      clienteId = cliente.id;
    }

    if (!clienteId || isNaN(clienteId) || clienteId <= 0) {
      showToast("ID de cliente inválido", "error");
      return;
    }

    let borradorId = null;

    setLoading(true);
    setError(null);

    try {
      const nuevaVenta = await createVentaBorrador({
        clienteId,
        cajaSessionId: Number(cajaSessionId),
        fecha: new Date().toISOString(),
        metodoPago
      });

      borradorId = nuevaVenta.id;

      // Distribuir las cantidades entre los lotes por vencimiento (FEFO)
      for (const item of ventaActual) {
        let restante = Number(item.cantidad);

        const lotesOrdenados = [...item.lotes].sort(
          (a, b) =>
            new Date(a.fechaVencimiento).getTime() -
            new Date(b.fechaVencimiento).getTime()
        );

        for (const lote of lotesOrdenados) {
          if (restante <= 0) break;

          const stockLote = Number(lote.cantidadDisponible);
          const cantidadLote = Math.min(restante, stockLote);

          if (cantidadLote <= 0) continue;

          await addDetalleVenta({
            ventaId: Number(nuevaVenta.id),
            productoId: Number(item.productoId),
            inventarioId: Number(lote.inventarioId),
            cantidad: cantidadLote,
            precioUnitario: Number(item.precio)
          });

          restante -= cantidadLote;
        }

        if (restante > 0) {
          throw new Error(
            `Stock insuficiente para ${item.nombre}`
          );
        }
      }

      await confirmarVenta(nuevaVenta.id);

      setTicket({
        id: nuevaVenta.id,
        fecha: new Date().toLocaleString(),
        productos: ventaActual,
        total,
        metodoPago,
        cliente: metodoPago === "Deuda" ? cliente : clienteGeneral,
        usuario: user?.name,
        cambio: cambioCalc
      });

      setVentaActual([]);
      setCliente(null);
      setMontoRecibido("");

      showToast(
        metodoPago === "Efectivo"
          ? `Venta completada. Cambio: Bs ${cambioCalc.toFixed(2)}`
          : "Venta completada",
        "success"
      );

      // Actualizar el stock del buscador
      await cargarDatos();

    } catch (err) {
      if (borradorId) {
        try {
          await anularVenta(
            borradorId,
            "Fallo al finalizar la venta"
          );
        } catch (error) {
          console.error(error);
        }
      }

      setVentaActual([]);
      setCliente(null);
      setMontoRecibido("");
      setError(err.message);

      showToast(
        "Error al finalizar venta: " + err.message,
        "error"
      );

    } finally {
      setLoading(false);
    }
  };

  if (cargandoCaja) {
    return (
      <div className="ventas-page">
        <div className="pos-loading">
          <span className="pos-loading-indicator" />
          <p>Verificando estado de caja...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ventas-page pos-page">

      {/* ENCABEZADO */}
      <header className="pos-header">
        <div className="pos-header-title">
          <div className="pos-title-icon">
            <span>🛒</span>
          </div>

          <div>
            <h1 className="page-title">Punto de Venta</h1>
            <p>Santa Salut · Gestión de ventas</p>
          </div>
        </div>

        <div className="pos-header-actions">
          <div className={`pos-caja-status ${cajaAbierta ? "is-open" : "is-closed"}`}>
            <span className="status-dot" />
            {cajaAbierta ? "Caja abierta" : "Caja cerrada"}
          </div>

          {cajaAbierta && (
            <button
              className="btn-verificar-caja"
              onClick={verificarCaja}
              type="button"
            >
              Verificar caja
            </button>
          )}
        </div>
      </header>

      {/* MENSAJES */}
      {loading && (
        <div className="pos-info-message">
          <span className="pos-loading-indicator" />
          Actualizando información...
        </div>
      )}

      {error && (
        <div className="pos-error-message">
          {error}
        </div>
      )}

      {/* MODAL DE APERTURA DE CAJA */}
      {showAperturaCaja && (
        <div className="modal-overlay">
          <div className="modal-content apertura-modal">
            <h2>Abrir Caja</h2>

            <p>
              No hay una caja abierta. Ingrese el monto inicial para abrir una.
            </p>

            <div className="form-group">
              <label>Monto Inicial (Bs)</label>

              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={montoApertura}
                onChange={(e) => setMontoApertura(e.target.value)}
                autoFocus
              />
            </div>

            <div className="actions">
              <button className="btn" onClick={abrirCaja}>
                Abrir Caja
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERFAZ PRINCIPAL */}
      {cajaAbierta && (
        <>
          <main className="pos-workspace">

            {/* CARRITO */}
            <section className="pos-panel pos-cart-panel">
              <div className="pos-panel-heading">
                <div>
                  <h2>Detalle de la venta</h2>
                  <p>Productos agregados al carrito</p>
                </div>

                <div className="pos-cart-counter">
                  {ventaActual.reduce(
                    (total, producto) =>
                      total + Number(producto.cantidad || 0),
                    0
                  )} unidades
                </div>
              </div>

              <div className="pos-cart-content">
                <VentaTable
                  venta={ventaActual}
                  onEditCantidad={editarCantidad}
                  onEditPrecio={editarPrecio}
                  onDelete={eliminarProducto}
                />
              </div>
            </section>

            {/* BUSCADOR Y PRODUCTOS */}
            <section className="pos-panel pos-catalog-panel">
              <div className="pos-panel-heading">
                <div>
                  <h2>Buscar productos</h2>
                  <p>Encuentra y agrega productos a la venta</p>
                </div>
              </div>

              <div className="pos-catalog-content">
                <VentaSearch
                  productosCatalogo={productosCatalogo}
                  onAdd={agregarProducto}
                />

                <div className="pos-catalog-hint">
                  <span>💡</span>
                  Escribe al menos 2 caracteres para buscar.
                </div>
              </div>
            </section>
          </main>

          {/* PANEL INFERIOR DE COBRO */}
          <section className="pos-checkout-panel">

            <div className="pos-checkout-payment">
              <div className="pos-checkout-heading">
                <h2>Datos del cobro</h2>
                <p>Cliente y método de pago</p>
              </div>

              <VentaPago
                metodoPago={metodoPago}
                setMetodoPago={setMetodoPago}
                total={calcularTotal()}
                cliente={cliente}
                setCliente={setCliente}
                clientes={clientes}
              />
            </div>

            <div className="pos-checkout-cash">
              <label htmlFor="monto-recibido">
                Monto recibido (Bs)
              </label>

              <input
                id="monto-recibido"
                type="number"
                step="0.01"
                min="0"
                value={montoRecibido}
                onChange={(e) => setMontoRecibido(e.target.value)}
                placeholder="0.00"
              />

              {metodoPago === "Efectivo" && (
                <div className="pos-change-display">
                  <span>Cambio</span>
                  <strong>
                    Bs {Math.max(0, Number(montoRecibido || 0) - calcularTotal()).toFixed(2)}
                  </strong>
                </div>
              )}
            </div>

            <div className="pos-checkout-action">
              <div className="pos-final-total">
                <span>Total a pagar</span>
                <strong>Bs {calcularTotal().toFixed(2)}</strong>
              </div>

              <button
                className="btn-finalizar"
                onClick={finalizarVenta}
                disabled={loading || ventaActual.length === 0}
                type="button"
              >
                <span>✓</span>
                {loading ? "Procesando..." : "COBRAR"}
              </button>
            </div>

          </section>
        </>
      )}

      {/* TICKET */}
      {ticket && (
        <TicketModal
          venta={ticket}
          onClose={() => setTicket(null)}
        />
      )}

    </div>
  );
};

export default Ventas;
