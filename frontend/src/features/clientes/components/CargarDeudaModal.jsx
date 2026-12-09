import { useState } from "react";
import { cargarDeudaCliente } from "../../../services/clienteService";
import { useToast } from "../../../components/ui/ToastContainer";

const CargarDeudaModal = ({ cliente, onClose, onCargoExitoso }) => {
    const { showToast } = useToast();
    const [monto, setMonto] = useState("");
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        const montoNum = parseFloat(monto);
        if (isNaN(montoNum) || montoNum <= 0) {
            setError("Ingrese un monto válido");
            return;
        }
        if (!window.confirm(`¿Cargar Bs ${montoNum.toFixed(2)} a la deuda de ${cliente.nombre}?`)) return;

        try {
            await cargarDeudaCliente(cliente.id, montoNum);
            showToast("Deuda cargada correctamente", "success");
            onCargoExitoso();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>Cargar Deuda — {cliente.nombre}</h2>
                <form onSubmit={handleSubmit}>
                    <p>Deuda actual: <strong>Bs {Number(cliente.deuda).toFixed(2)}</strong></p>
                    <div className="form-group">
                        <label>Monto a cargar (Bs)</label>
                        <input type="number" step="0.01" min="0.01"
                               value={monto} onChange={(e) => setMonto(e.target.value)}
                               placeholder="0.00" required autoFocus/>
                    </div>
                    {error && <p style={{color: "red"}}>{error}</p>}
                    <div className="actions">
                        <button type="submit" className="btn">Cargar Deuda</button>
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CargarDeudaModal;