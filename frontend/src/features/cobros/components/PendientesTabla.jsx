import { useState, useEffect } from "react";
import { DollarSign, Search } from "lucide-react";
import CobrarDeudaModal from "../../clientes/components/CobrarDeudaModal";
import { getClientes } from "../../../services/clienteService";

const PendientesTabla = ({ onPagoExitoso }) => {
  const [deudas, setDeudas] = useState([]);
  const [filteredDeudas, setFilteredDeudas] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const loadDeudas = async () => {
    const clientes = (await getClientes()).filter(c => c.deuda > 0);
    const deudasPendientes = clientes.map(c => ({
      id: c.id,
      clienteId: c.id,
      clienteNombre: c.nombre,
      clienteCi: c.ci || "—",
      saldoPendiente: c.deuda,
    }));
    setDeudas(deudasPendientes);
    setFilteredDeudas(deudasPendientes);
    setLoading(false);
  };

  useEffect(() => {
    loadDeudas();
  }, []);

  useEffect(() => {
    if (filterText.trim() === "") {
      setFilteredDeudas(deudas);
    } else {
      const lower = filterText.toLowerCase();
      const filtradas = deudas.filter(d =>
        d.clienteNombre.toLowerCase().includes(lower) ||
        d.clienteCi.includes(lower)
      );
      setFilteredDeudas(filtradas);
    }
  }, [filterText, deudas]);

  const handleCobrar = (deuda) => {
    const clientes = JSON.parse(localStorage.getItem("clientes") || "[]");
    const cliente = clientes.find(c => c.id === deuda.clienteId);
    if (cliente) {
      setSelectedCliente(cliente);
      setShowModal(true);
    }
  };

  const handleCobroExitoso = () => {
    setShowModal(false);
    loadDeudas();
    if (onPagoExitoso) onPagoExitoso();
  };

  if (loading) return <div className="loading">Cargando deudas pendientes...</div>;

  return (
    <>
      <div className="filter-container">
        <Search size={18} className="filter-icon" />
        <input
          type="text"
          placeholder="Filtrar por nombre o CI del cliente..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="filter-input"
        />
      </div>
      <div className="pendientes-table-wrapper">
        {filteredDeudas.length === 0 ? (
          <div className="empty-message">No hay deudas pendientes que coincidan con el filtro.</div>
        ) : (
          <table className="data-table pendientes-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>CI</th>
                <th>Monto original</th>
                <th>Saldo pendiente</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredDeudas.map(d => (
                <tr key={d.id}>
                  <td>{new Date(d.fecha).toLocaleDateString()}</td>
                  <td>{d.clienteNombre}</td>
                  <td>{d.clienteCi}</td>
                  <td>Bs {d.monto.toFixed(2)}</td>
                  <td className="saldo-pendiente">Bs {d.saldoPendiente.toFixed(2)}</td>
                  <td className="actions-cell">
                    <button
                      className="action-btn cobrar"
                      onClick={() => handleCobrar(d)}
                      title="Cobrar esta deuda"
                    >
                      <DollarSign size={16} /> Cobrar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showModal && selectedCliente && (
        <CobrarDeudaModal
          cliente={selectedCliente}
          onClose={() => setShowModal(false)}
          onCobroExitoso={handleCobroExitoso}
        />
      )}
    </>
  );
};

export default PendientesTabla;