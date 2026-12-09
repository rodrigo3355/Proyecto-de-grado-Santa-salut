
import { useState, useEffect } from "react";
import {
  X,
  Wallet,
  UserRound,
  Phone,
  CreditCard,
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
  ReceiptText,
  CalendarDays,
  Clock,
} from "lucide-react";

import { getAbonosCliente } from "../../../services/clienteService";

const CuentaCorrienteModal = ({ cliente, onClose }) => {
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let activo = true;

    const cargarMovimientos = async () => {
      try {
        setLoading(true);
        const data = await getAbonosCliente(cliente.id);

        if (activo) {
          setMovimientos(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error al cargar historial:", err);
      } finally {
        if (activo) {
          setLoading(false);
        }
      }
    };

    cargarMovimientos();

    return () => {
      activo = false;
    };
  }, [cliente.id]);

  const tipoLabel = {
    Abono: {
      text: "Abono",
      class: "abono",
      icon: ArrowDownLeft,
      signo: "+",
    },
    Cargo: {
      text: "Cargo",
      class: "cargo",
      icon: ArrowUpRight,
      signo: "+",
    },
    Anulacion: {
      text: "Anulación",
      class: "anulacion",
      icon: RotateCcw,
      signo: "",
    },
  };

  const deudaActual = Number(cliente.deuda) || 0;

  const formatearMonto = (monto) =>
    `Bs ${Number(monto || 0).toFixed(2)}`;

  const formatearFecha = (fecha) => {
    if (!fecha) return "Fecha no disponible";

    const date = new Date(fecha);

    if (Number.isNaN(date.getTime())) {
      return "Fecha no disponible";
    }

    return date.toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatearHora = (fecha) => {
    if (!fecha) return "";

    const date = new Date(fecha);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleTimeString("es-BO", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="modal-overlay cuenta-overlay" onClick={onClose}>
      <div
        className="cuenta-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cuenta-header">
          <div className="cuenta-header-icon">
            <Wallet size={23} />
          </div>

          <div className="cuenta-header-info">
            <span className="cuenta-eyebrow">GESTIÓN DE CLIENTES</span>
            <h2>Cuenta corriente</h2>
            <p>Estado de cuenta y movimientos registrados</p>
          </div>

          <button
            className="cuenta-close"
            onClick={onClose}
            title="Cerrar"
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        <div className="cuenta-body">
          <div className="cuenta-resumen">
            <div className="cuenta-resumen-info">
              <span className="cuenta-resumen-label">
                SALDO PENDIENTE
              </span>

              <strong>{formatearMonto(deudaActual)}</strong>

              <span className="cuenta-resumen-description">
                {deudaActual > 0
                  ? "El cliente tiene un saldo pendiente"
                  : "El cliente no tiene deudas pendientes"}
              </span>
            </div>

            <div className="cuenta-resumen-icon">
              <Wallet size={30} />
            </div>
          </div>

          <section className="cuenta-cliente">
            <div className="cuenta-section-title">
              <UserRound size={17} />
              <h3>Información del cliente</h3>
            </div>

            <div className="cuenta-cliente-grid">
              <div className="cuenta-dato">
                <span>Nombre completo</span>
                <strong>{cliente.nombre || "Sin nombre"}</strong>
              </div>

              <div className="cuenta-dato">
                <span>Documento de identidad</span>
                <strong>{cliente.ci || "No registrado"}</strong>
              </div>

              <div className="cuenta-dato">
                <span>Teléfono</span>
                <strong>{cliente.telefono || "No registrado"}</strong>
              </div>
            </div>
          </section>

          <section className="cuenta-historial">
            <div className="cuenta-section-title cuenta-historial-title">
              <ReceiptText size={17} />
              <h3>Historial de movimientos</h3>

              {!loading && (
                <span className="cuenta-total-movimientos">
                  {movimientos.length} registros
                </span>
              )}
            </div>

            {loading ? (
              <div className="cuenta-loading">
                <div className="cuenta-spinner"></div>
                <p>Cargando movimientos...</p>
              </div>
            ) : movimientos.length === 0 ? (
              <div className="cuenta-empty">
                <div className="cuenta-empty-icon">
                  <ReceiptText size={30} />
                </div>
                <strong>Sin movimientos registrados</strong>
                <p>Cuando existan movimientos, aparecerán en esta sección.</p>
              </div>
            ) : (
              <div className="cuenta-table-container">
                <table className="cuenta-table">
                  <thead>
                    <tr>
                      <th>FECHA</th>
                      <th>TIPO DE MOVIMIENTO</th>
                      <th className="cuenta-monto-header">MONTO</th>
                    </tr>
                  </thead>

                  <tbody>
                    {movimientos.map((m) => {
                      const tipo = tipoLabel[m.tipo] || {
                        text: m.tipo || "Movimiento",
                        class: "otro",
                        icon: ReceiptText,
                        signo: "",
                      };

                      const Icono = tipo.icon;

                      return (
                        <tr key={m.id}>
                          <td>
                            <div className="cuenta-fecha">
                              <CalendarDays size={15} />
                              <div>
                                <strong>{formatearFecha(m.fecha)}</strong>
                                <span>
                                  <Clock size={11} />
                                  {formatearHora(m.fecha)}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className={`cuenta-tipo ${tipo.class}`}>
                              <Icono size={15} />
                              {tipo.text}
                            </span>
                          </td>

                          <td className="cuenta-monto">
                            {tipo.signo}
                            {formatearMonto(m.abono)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div className="cuenta-footer">
          <span>
            <CreditCard size={15} />
            Estado de cuenta del cliente
          </span>

          <button
            type="button"
            className="cuenta-btn-cerrar"
            onClick={onClose}
          >
            Cerrar ventana
          </button>
        </div>
      </div>
    </div>
  );
};

export default CuentaCorrienteModal;
