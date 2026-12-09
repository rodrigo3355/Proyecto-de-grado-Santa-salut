import { Edit } from "lucide-react";

const ProductsTable = ({ products, onEdit, isAdmin = false }) => {
  if (!Array.isArray(products) || products.length === 0) {
    return (
      <div className="empty-table-message">
        <span>📦</span>
        <p>No hay productos registrados</p>
      </div>
    );
  }

  const truncarDescripcion = (texto, limite = 60) => {
    if (!texto) return "—";
    return texto.length <= limite ? texto : texto.substring(0, limite) + "...";
  };

  return (
    <div className="productos-table-wrapper">
      <div className="table-header-info">
        <span className="productos-count">Mostrando {products.length} productos</span>
      </div>
      <div className="table-responsive">
        <table className="data-table productos-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Descripción</th>
              <th>Precio Venta</th>
              {isAdmin && <th className="actions-header">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.categoriaNombre}</td>
                <td className="descripcion-cell" title={p.descripcion || ""}>{truncarDescripcion(p.descripcion)}</td>
                <td>Bs {p.precio_venta}</td>
                {isAdmin && (
                  <td className="actions-cell">
                    <button
                      className="action-btn edit"
                      onClick={() => onEdit(p)}
                      title="Editar producto"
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

export default ProductsTable;