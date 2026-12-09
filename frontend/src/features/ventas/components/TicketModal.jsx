
import { X, Receipt, Store, CalendarDays, User, CreditCard, Printer } from "lucide-react";

const TicketModal = ({ venta, onClose }) => {
  if (!venta) return null;

  const imprimirTicket = () => {
    window.print();
  };

  return (
    <div className="ticket-overlay" onClick={onClose}>
      <div
        className="ticket-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ticket-header">
          <div className="ticket-header-icon">
            <Receipt size={23} />
          </div>

          <div className="ticket-header-title">
            <h2>Venta completada</h2>
            <p>Comprobante de venta</p>
          </div>

          <button
            type="button"
            className="ticket-close"
            onClick={onClose}
            aria-label="Cerrar ticket"
          >
            <X size={20} />
          </button>
        </div>

        <div className="ticket-success">
          <span>✓</span>
          <div>
            <strong>¡Venta realizada correctamente!</strong>
            <p>El registro de la venta se completó.</p>
          </div>
        </div>

        <div className="ticket-business">
          <div className="ticket-business-icon">
            <Store size={25} />
          </div>

          <div>
            <h3>SANTA SALUT</h3>
            <p>Micro Mercado</p>
          </div>
        </div>

        <div className="ticket-information">
          <div>
            <CalendarDays size={16} />
            <span>{venta.fecha}</span>
          </div>

          <div>
            <CreditCard size={16} />
            <span>Método: {venta.metodoPago}</span>
          </div>

          <div>
            <User size={16} />
            <span>Cliente: {venta.cliente?.nombre || "Consumidor Final"}</span>
          </div>

          <div>
            <User size={16} />
            <span>Vendedor: {venta.usuario || "Usuario"}</span>
          </div>

          <div className="ticket-number">
            <span>N.º de venta</span>
            <strong>#{venta.id}</strong>
          </div>
        </div>

        <div className="ticket-products">
          <h4>Detalle de productos</h4>

          <div className="ticket-products-heading">
            <span>Producto</span>
            <span>Subtotal</span>
          </div>

          {(venta.productos || []).map((producto, index) => {
            const cantidad = Number(producto.cantidad || 0);
            const precio = Number(producto.precio || 0);
            const subtotal = cantidad * precio;

            return (
              <div className="ticket-product" key={`${producto.productoId || producto.nombre}-${index}`}>
                <div className="ticket-product-info">
                  <strong>{producto.nombre}</strong>
                  <span>
                    {cantidad} × Bs {precio.toFixed(2)}
                  </span>
                </div>

                <strong className="ticket-product-subtotal">
                  Bs {subtotal.toFixed(2)}
                </strong>
              </div>
            );
          })}
        </div>

        <div className="ticket-total-section">
          <div className="ticket-total-row">
            <span>Total de la venta</span>
            <strong>Bs {Number(venta.total || 0).toFixed(2)}</strong>
          </div>

          {venta.metodoPago === "Efectivo" && (
            <div className="ticket-total-row ticket-change">
              <span>Cambio</span>
              <strong>Bs {Number(venta.cambio || 0).toFixed(2)}</strong>
            </div>
          )}
        </div>

        <div className="ticket-footer">
          <p>No válido para crédito fiscal</p>
          <strong>¡Gracias por su compra!</strong>
          <span>Santa Salut · Siempre cerca de ti</span>
        </div>

        <div className="ticket-actions">
          <button
            type="button"
            className="ticket-print-btn"
            onClick={imprimirTicket}
          >
            <Printer size={17} />
            Imprimir
          </button>

          <button
            type="button"
            className="ticket-finish-btn"
            onClick={onClose}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketModal;
