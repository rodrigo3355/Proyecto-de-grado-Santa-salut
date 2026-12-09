import { Edit } from "lucide-react";

const ProveedoresTable = ({ proveedores, onEdit }) => {
  if (!proveedores || proveedores.length === 0) {
    return (
      <div className="empty-table-message">
        <span>📭</span>
        <p>No hay proveedores registrados</p>
      </div>
    );
  }

  return (
    <div className="proveedores-table-wrapper">
      <div className="table-header-info">
        <span className="proveedores-count">Total: {proveedores.length} proveedores</span>
      </div>
      <div className="table-responsive">
        <table className="data-table proveedores-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>CI</th>
              <th>Teléfono</th>
              <th className="actions-header">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {proveedores.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.ci || "—"}</td>
                <td>{p.telefono || "—"}</td>
                <td className="actions-cell">
                  <button className="action-btn edit" onClick={() => onEdit(p)} title="Editar proveedor">
                    <Edit size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProveedoresTable;