import { useState } from "react";
import { X } from "lucide-react";

const CierreModal = ({ caja, egresos = 0, onClose, onSave, showToast }) => {
    if (!caja) return null;

    const [montoFinal, setMontoFinal] = useState("");
    const montoInicial = Number(caja.montoInicial) || 0;
    const ventas = Number(caja.ventas) || 0;


    const handleSubmit = (e) => {
        e.preventDefault();
        const final = parseFloat(montoFinal);
        if (isNaN(final) || final < 0) {
            showToast("Ingrese un monto final válido", "warning");
            return;
        }
        // Enviar el monto final al padre (Caja.jsx)
        onSave({ montoFinal: final });
    };

    const totalSistema = montoInicial + ventas - (Number(egresos) || 0);
    const final = parseFloat(montoFinal) || 0;
    const diferencia = final - totalSistema;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content cierre-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>
                    <X size={20} />
                </button>
                <h2>Cerrar Caja</h2>
                <form onSubmit={handleSubmit}>
                    <div className="cierre-info">
                        <div className="info-row">
                            <span>Total según sistema:</span>
                            <strong>Bs {totalSistema.toFixed(2)}</strong>
                        </div>
                        <div className="info-row" style={{ marginTop: "0.5rem" }}>
                            <span>Diferencia calculada:</span>
                            <strong style={{ 
                                color: diferencia > 0 ? "#4ade80" : diferencia < 0 ? "#ef4444" : "#ffc107" 
                            }}>
                                {diferencia > 0 ? "+" : ""}{diferencia.toFixed(2)}
                            </strong>
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Monto contado (Bs)</label>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={montoFinal}
                            onChange={(e) => setMontoFinal(e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-danger">
                            Cerrar Caja
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CierreModal;