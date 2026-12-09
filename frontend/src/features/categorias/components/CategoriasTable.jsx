import { Edit } from "lucide-react";

const CategoriasTable = ({ categorias, onEdit, isAdmin = false }) => {
  if (!Array.isArray(categorias) || categorias.length === 0) {
    return (
      <div className="empty-table-message">
        <span>🏷️</span>
        <p>No hay categorías registradas</p>
      </div>
    );
  }

  const truncar = (texto, limite = 60) => {
    if (!texto) return "—";
    return texto.length <= limite ? texto : texto.substring(0, limite) + "...";
  };

  return (
    <div className="categorias-table-wrapper">
      <div className="table-header-info">
        <span className="categorias-count">Mostrando {categorias.length} categorías</span>
      </div>
      <div className="table-responsive">
        <table className="data-table categorias-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Descripción</th>
              {isAdmin && <th className="actions-header">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.nombre}</td>
                <td className="descripcion-cell" title={c.descripcion || ""}>{truncar(c.descripcion)}</td>
                {isAdmin && (
                  <td className="actions-cell">
                    <button
                      className="action-btn edit"
                      onClick={() => onEdit(c)}
                      title="Editar categoría"
                    >
                      <Edit size={16} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CategoriasTable;
