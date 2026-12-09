import { useState } from "react";
import { X } from "lucide-react";

const AperturaModal = ({ onClose, onSave, showToast }) => {
  const [montoInicial, setMontoInicial] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!montoInicial || montoInicial <= 0) {
      showToast("Ingrese un monto inicial válido", "warning");
      return;
    }
    onSave({ montoInicial });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content apertura-modal">
        <button className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>
        <h2>Abrir Caja</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Monto Inicial (Bs)</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={montoInicial}
              onChange={(e) => setMontoInicial(e.target.value)}
              autoFocus
            />
          </div>
          <div className="actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn">
              Abrir Caja
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AperturaModal;