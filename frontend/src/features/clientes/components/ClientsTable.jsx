
import { Edit, DollarSign, Search } from "lucide-react";

const ClientsTable = ({
  clientes,
  onEdit,
  onAbonar,
  onVerCuenta
}) => {
  if (!clientes || clientes.length === 0) {
    return (
      <div className="empty-table-message">
        <span>📭</span>
        <p>No hay clientes registrados</p>
      </div>
    );
  }

  return (
    <div className="clientes-table-wrapper">
      <div className="table-header-info">
        <span className="clientes-count">
          Total: {clientes.length} clientes
        </span>
      </div>

      <div className="table-responsive">
        <table className="data-table clientes-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>CI</th>
              <th>Teléfono</th>
              <th>Deuda</th>
              <th className="actions-header">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {clientes.map((c) => {
              const deuda = Number(c.deuda) || 0;
              const tieneDeuda = deuda > 0;

              return (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.nombre}</td>
                  <td>{c.ci || "—"}</td>
                  <td>{c.telefono || "—"}</td>

                  <td>
                    <span
                      className={`deuda-badge ${
                        tieneDeuda ? "deuda-positive" : "deuda-zero"
                      }`}
                    >
                      {tieneDeuda
                        ? `Bs ${deuda.toFixed(2)}`
                        : "Sin deuda"}
                    </span>
                  </td>

                  <td className="actions-cell">
                    <button
                      type="button"
                      className="action-btn edit"
                      onClick={() => onEdit(c)}
                      title="Editar cliente"
                    >
                      <Edit size={16} />
                    </button>

                    {tieneDeuda && (
                      <button
                        type="button"
                        className="action-btn abonar"
                        onClick={() => onAbonar(c)}
                        title="Abonar a la deuda"
                      >
                        <DollarSign size={16} />
                      </button>
                    )}

                    <button
                      type="button"
                      className="action-btn ver-cuenta"
                      onClick={() => onVerCuenta(c)}
                      title="Ver cuenta corriente"
                    >
                      <Search size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClientsTable;
