import { useState } from "react";
import { X } from "lucide-react";
import { abonarDeuda } from "../../../services/clienteService";

const AbonarModal = ({ cliente, onClose, onAbonoExitoso }) => {
  const [monto, setMonto] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0) {
      setError("Ingrese un monto válido");
      return;
    }
    if (montoNum > cliente.deuda) {
      setError("El monto no puede superar la deuda");
      return;
    }
    setLoading(true);
    try {
      await abonarDeuda(cliente.id, montoNum);
      if (onAbonoExitoso) onAbonoExitoso();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content abonar-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Abonar a deuda</h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="cliente-info">
          <p><strong>Cliente:</strong> {cliente.nombre}</p>
          <p><strong>Deuda actual:</strong> Bs {cliente.deuda}</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Monto a abonar (Bs)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max={cliente.deuda}
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              required
              autoFocus
            />
          </div>
          {error && <div className="form-error">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? "Procesando..." : "Abonar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AbonarModal;