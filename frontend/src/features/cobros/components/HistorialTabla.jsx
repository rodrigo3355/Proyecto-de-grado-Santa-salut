import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { getClientes, getAbonosCliente } from "../../../services/clienteService";

const HistorialTabla = () => {
  const [pagos, setPagos] = useState([]);
  const [filteredPagos, setFilteredPagos] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(true);

  const loadPagos = async () => {
    const clientes = await getClientes();
    const listas = await Promise.all(clientes.map(c => getAbonosCliente(c.id)));
    const cobros = listas.flat().map(m => ({
      id: m.id,
      clienteNombre: clientes.find(c => c.id === m.clienteId)?.nombre || "—",
      fecha: m.fecha,
      monto: Number(m.abono),
    }));
    setPagos(cobros);
    setFilteredPagos(cobros);
    setLoading(false);
  };

  useEffect(() => {
    loadPagos();
  }, []);

  useEffect(() => {
    if (filterText.trim() === "") {
      setFilteredPagos(pagos);
    } else {
      const lower = filterText.toLowerCase();
      const filtrados = pagos.filter(p =>
        p.clienteNombre.toLowerCase().includes(lower)
      );
      setFilteredPagos(filtrados);
    }
  }, [filterText, pagos]);

  if (loading) return <div className="loading">Cargando historial de pagos...</div>;

  return (
    <>
      <div className="filter-container">
        <Search size={18} className="filter-icon" />
        <input
          type="text"
          placeholder="Filtrar por nombre del cliente..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="filter-input"
        />
      </div>
      <div className="historial-table-wrapper">
        {filteredPagos.length === 0 ? (
          <div className="empty-message">No hay pagos registrados que coincidan con el filtro.</div>
        ) : (
          <table className="data-table historial-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Monto</th>
                <th>Método</th>
                <th>Observación</th>
              </tr>
            </thead>
            <tbody>
              {filteredPagos.map(p => (
                <tr key={p.id}>
                  <td>{new Date(p.fecha).toLocaleString()}</td>
                  <td>{p.clienteNombre}</td>
                  <td>Bs {p.monto.toFixed(2)}</td>
                  <td>{p.metodoPago}</td>
                  <td>{p.observacion || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};

export default HistorialTabla;