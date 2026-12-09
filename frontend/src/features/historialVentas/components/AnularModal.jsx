import { useState } from "react";
import { X } from "lucide-react";

const AnularModal = ({ venta, onClose, onConfirm, showToast }) => {    const [motivo, setMotivo] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmed = motivo.trim();
        if (!trimmed) {
            showToast("Debe escribir un motivo para la anulación", "warning");
            return;
        }
        setLoading(true);
        try {
            await onConfirm(venta.id, trimmed);
            setLoading(false);
            onClose();
        } catch (err) {
            showToast("Error al anular: " + err.message, "error");
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content anular-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Anular Venta #{venta.id}</h2>
                    <button className="modal-close" onClick={onClose}><X size={20} /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Motivo de la anulación *</label>
                        <textarea
                            value={motivo}
                            onChange={(e) => setMotivo(e.target.value)}
                            placeholder="Ej: Venta duplicada, error de producto, etc."
                            rows="4"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
                        <button type="submit" className="btn btn-danger" disabled={loading}>
                            {loading ? "Anulando..." : "Anular Venta"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AnularModal;