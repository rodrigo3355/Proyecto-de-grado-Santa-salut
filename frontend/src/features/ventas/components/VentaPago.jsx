// src/features/ventas/components/VentaPago.jsx
const VentaPago = ({ metodoPago, setMetodoPago, total, cliente, setCliente, clientes }) => {
  return (
    <div className="venta-pago-card">
      <div className="total-section">
        <span>Total</span>
        <span className="total-amount">Bs {total.toFixed(2)}</span>
      </div>
      <div className="pago-section">
        <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)} className="pago-select">
          <option value="Efectivo">Efectivo</option>
          <option value="QR">QR</option>
          <option value="Tarjeta">Tarjeta</option>
          <option value="Deuda">Adeudado</option>
        </select>

        {/* Selector de cliente siempre visible con opción pre-seleccionada */}
        <select
          className="cliente-select"
          onChange={(e) => {
            const selected = clientes.find(c => c.id === Number(e.target.value));
            setCliente(selected);
          }}
          value={cliente?.id || ""}
        >
          <option value="">Seleccionar cliente</option>
          {clientes.map(c => (
            <option key={c.id} value={c.id}>{c.nombre} (CI: {c.ci})</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default VentaPago;