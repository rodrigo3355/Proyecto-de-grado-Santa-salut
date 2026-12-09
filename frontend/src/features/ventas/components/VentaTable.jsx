
import { Trash2, Minus, Plus } from "lucide-react";

const VentaTable = ({
  venta,
  onEditCantidad,
  onEditPrecio,
  onDelete
}) => {
  if (venta.length === 0) {
    return (
      <div className="empty-cart">
        <span>🛒</span>
        <p>No hay productos agregados</p>
      </div>
    );
  }

  return (
    <div className="venta-table-container">
      <table className="venta-table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Precio unit.</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {venta.map((producto) => {
            const cantidad = Number(producto.cantidad || 0);
            const stock = Number(producto.cantidadDisponible || 0);
            const precio = Number(producto.precio || 0);
            const subtotal = precio * cantidad;

            return (
              <tr key={producto.productoId}>
                <td className="producto-nombre">
                  {producto.nombre}
                </td>

                <td>
                  <div className="cantidad-control">
                    <button
                      type="button"
                      className="cantidad-btn"
                      onClick={() =>
                        onEditCantidad(producto.productoId, cantidad - 1)
                      }
                      disabled={cantidad <= 1}
                      title="Disminuir cantidad"
                      aria-label={`Disminuir cantidad de ${producto.nombre}`}
                    >
                      <Minus size={15} />
                    </button>

                    <input
                      type="number"
                      value={producto.cantidad}
                      onChange={(e) =>
                        onEditCantidad(
                          producto.productoId,
                          e.target.value === "" ? "" : Number(e.target.value)
                        )
                      }
                      min="1"
                      max={stock}
                      step="1"
                      className="cantidad-input"
                      aria-label={`Cantidad de ${producto.nombre}`}
                    />

                    <button
                      type="button"
                      className="cantidad-btn cantidad-btn-plus"
                      onClick={() =>
                        onEditCantidad(producto.productoId, cantidad + 1)
                      }
                      disabled={cantidad >= stock}
                      title="Aumentar cantidad"
                      aria-label={`Aumentar cantidad de ${producto.nombre}`}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </td>

                <td>
                  <div className="precio-editable">
                    <span>Bs</span>
                    <input
                      type="number"
                      value={producto.precio}
                      onChange={(e) =>
                        onEditPrecio(producto.productoId, e.target.value)
                      }
                      min="0"
                      step="0.01"
                      className="precio-input"
                      aria-label={`Precio unitario de ${producto.nombre}`}
                    />
                  </div>
                </td>

                <td className="subtotal-cell">
                  Bs {subtotal.toFixed(2)}
                </td>

                <td>
                  <button
                    type="button"
                    onClick={() => onDelete(producto.productoId)}
                    className="delete-item-btn"
                    title="Eliminar producto"
                    aria-label={`Eliminar ${producto.nombre}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default VentaTable;
