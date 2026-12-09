import { Edit } from "lucide-react";

const UsersTable = ({ users, onEdit }) => {
  if (!users || users.length === 0) {
    return (
      <div className="empty-table-message">
        <span>📭</span>
        <p>No hay usuarios registrados</p>
      </div>
    );
  }

  return (
    <div className="usuarios-table-wrapper">
      <div className="table-header-info">
        <span className="usuarios-count">Total: {users.length} usuarios</span>
      </div>
      <div className="table-responsive">
        <table className="data-table usuarios-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol</th>
              <th className="actions-header">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nombre}</td>
                <td>{u.email || "—"}</td>
                <td><span className={`role-badge role-${u.rol}`}>{u.rolTexto === "administrador" ? "Administrador" : "Cajero"}</span></td>
                <td className="actions-cell">
                  <button className="action-btn edit" onClick={() => onEdit(u)} title="Editar usuario">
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

export default UsersTable;