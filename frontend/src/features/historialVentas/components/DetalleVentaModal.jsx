const DetalleVentaModal = ({ venta, onClose }) => {
  if (!venta) return null;

  const formatearFecha = (fechaStr) => {
    try {
      const fecha = new Date(fechaStr);
      if (isNaN(fecha.getTime())) return fechaStr;
      return fecha.toLocaleString();
    } catch {
      return fechaStr;
    }
  };

  // Si el backend no devuelve productos en la venta, mostramos mensaje
  const productos = venta.productos || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content detalle-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Detalle de Venta #{venta.id}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="detalle-info">
          <p><strong>Fecha:</strong> {formatearFecha(venta.fecha)}</p>
          <p><strong>Usuario:</strong> {venta.usuarioNombre || "—"}</p>
          <p><strong>Método de pago:</strong> {venta.metodoPago || "—"}</p>
          <p><strong>Cliente:</strong> {venta.clienteNombre || "Cliente general"}</p>
          <p><strong>Estado:</strong> {venta.estado || "Borrador"}</p>
        </div>

        <h3>Productos vendidos</h3>
        {productos.length === 0 ? (
          <p>No hay productos en esta venta</p>
        ) : (
          <div className="detalle-items">
            <table className="detalle-items-table">
              <thead>
                <tr>
                  <th>Producto/Combo</th>
                  <th>Cantidad</th>
                  <th>Precio</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((p, idx) => (
                  <tr key={idx}>
                    <td>{p.nombre || "Producto"}</td>
                    <td>{p.cantidad || 0}</td>
                    <td>Bs {Number(p.precio || 0).toFixed(2)}</td>
                    <td>Bs {(Number(p.precio || 0) * Number(p.cantidad || 0)).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="3"><strong>Total</strong></td>
                  <td><strong>Bs {Number(venta.total).toFixed(2)}</strong></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        <div className="actions">
          <button className="btn" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
};

export default DetalleVentaModal;