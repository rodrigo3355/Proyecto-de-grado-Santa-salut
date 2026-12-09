import { useState, useEffect, useMemo } from "react";
import { X, DollarSign } from "lucide-react";
import { abonarDeuda } from "../../../services/clienteService";

const CobrarDeudaModal = ({ cliente, onClose, onCobroExitoso, defaultDeudaId = null }) => {
  const [deudasPendientes, setDeudasPendientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeudas, setSelectedDeudas] = useState([]);
  const [metodoPago, setMetodoPago] = useState("Efectivo");
  const [observacion, setObservacion] = useState("");
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(false);

  const caja = useMemo(() => {
    const raw = localStorage.getItem("cajaActual");
    return raw ? JSON.parse(raw) : null;
  }, []);

  useEffect(() => {
    const creditos = JSON.parse(localStorage.getItem("creditos") || "[]");
    const misDeudas = creditos.filter(c => c.clienteId === cliente.id && c.saldoPendiente > 0);
    setDeudasPendientes(misDeudas);
    if (defaultDeudaId && misDeudas.some(d => d.id === defaultDeudaId)) {
      setSelectedDeudas([defaultDeudaId]);
    }
    setLoading(false);
  }, [cliente, defaultDeudaId]);

  if (!caja) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <h2>Caja cerrada</h2>
          <p>No se puede cobrar la deuda porque la caja está cerrada.</p>
          <div className="actions">
            <button className="btn" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    );
  }

  const handleSelectDeuda = (deudaId) => {
    setSelectedDeudas(prev =>
      prev.includes(deudaId) ? prev.filter(id => id !== deudaId) : [...prev, deudaId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (selectedDeudas.length === 0) {
      setError("Seleccione al menos una deuda a pagar");
      return;
    }

    const deudasSeleccionadas = deudasPendientes.filter(d => selectedDeudas.includes(d.id));
    const totalDeuda = deudasSeleccionadas.reduce((sum, d) => sum + d.saldoPendiente, 0);
    
    let montoAbonar = prompt(`Ingrese el monto a pagar (máximo Bs ${totalDeuda.toFixed(2)})`, totalDeuda.toFixed(2));
    if (!montoAbonar) return;
    montoAbonar = parseFloat(montoAbonar);
    if (isNaN(montoAbonar) || montoAbonar <= 0) {
      setError("Monto inválido");
      return;
    }
    if (montoAbonar > totalDeuda) {
      setError("El monto no puede superar la deuda seleccionada");
      return;
    }

    setProcesando(true);
    try {
      await abonarDeuda(cliente.id, montoAbonar);
      if (onCobroExitoso) onCobroExitoso({monto: montoAbonar, metodoPago, observacion});
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  if (loading) return <div className="modal-overlay"><div className="modal-content">Cargando deudas...</div></div>;

  if (deudasPendientes.length === 0) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <h2>Sin deudas pendientes</h2>
          <p>El cliente {cliente.nombre} no tiene deudas activas.</p>
          <div className="actions">
            <button className="btn" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Cobrar deuda</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="cliente-info">
          <p><strong>Cliente:</strong> {cliente.nombre}</p>
          <p><strong>Deuda total:</strong> Bs {deudasPendientes.reduce((s,d)=>s+d.saldoPendiente,0).toFixed(2)}</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Seleccione las deudas a pagar</label>
            <div className="deudas-list">
              {deudasPendientes.map(d => (
                <label key={d.id} className="deuda-item">
                  <input type="checkbox" checked={selectedDeudas.includes(d.id)} onChange={() => handleSelectDeuda(d.id)} />
                  <span>Venta #{d.id} - </span>
                  <span>Monto original: Bs {d.monto} - </span>
                  <span>Saldo: Bs {d.saldoPendiente.toFixed(2)}</span>
                  {d.fechaVencimiento && <span> (Vence: {new Date(d.fechaVencimiento).toLocaleDateString()})</span>}
                </label>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Método de pago</label>
            <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
              <option value="Efectivo">Efectivo</option>
              <option value="QR">QR</option>
              <option value="Tarjeta">Tarjeta</option>
            </select>
          </div>
          <div className="form-group">
            <label>Observación (opcional)</label>
            <textarea value={observacion} onChange={(e) => setObservacion(e.target.value)} rows="2" placeholder="Ej: Abono a facturas seleccionadas..." />
          </div>
          {error && <div className="form-error">{error}</div>}
          <div className="actions">
            <button type="button" className="btn-secondary" onClick={onClose}><X size={16} /> Cancelar</button>
            <button type="submit" className="btn" disabled={procesando}>
              <DollarSign size={16} /> {procesando ? "Procesando..." : "Cobrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CobrarDeudaModal;
