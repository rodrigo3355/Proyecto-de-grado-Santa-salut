import { useState, useEffect } from "react";
import { X, AlertCircle } from "lucide-react";
import { getProductos } from "../../../services/productoService";
import { getProveedores } from "../../../services/proveedorService";

const StockFormModal = ({ onClose, onSave }) => {
  const [form, setForm] = useState({
    productoId: "",
    proveedorId: "",
    cantidad: "",
    precio_compra: "",
    fecha_vencimiento: "",
  });
  const [errores, setErrores] = useState({});
  const [productos, setProductos] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      setLoading(true);
      try {
        const [productosData, proveedoresData] = await Promise.all([
          getProductos(),
          getProveedores(),
        ]);
        setProductos(Array.isArray(productosData) ? productosData : []);
        setProveedores(Array.isArray(proveedoresData) ? proveedoresData : []);
      } catch (error) {
        console.error("Error al cargar datos del formulario de stock:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errores[name]) setErrores({ ...errores, [name]: "" });
  };

  const validar = () => {
    const nuevos = {};
    if (!form.productoId) nuevos.productoId = "Seleccione un producto";
    if (!form.proveedorId) nuevos.proveedorId = "Seleccione un proveedor";
    if (!form.cantidad || Number(form.cantidad) <= 0) nuevos.cantidad = "La cantidad debe ser mayor a 0";
    if (!form.precio_compra || Number(form.precio_compra) <= 0) nuevos.precio_compra = "El costo debe ser mayor a 0";
    if (!form.fecha_vencimiento) nuevos.fecha_vencimiento = "Elija la fecha de vencimiento";
    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validar()) onSave(form);
  };

  const errorEn = (campo) =>
    errores[campo] && (
      <small style={{ color: "#ef4444" }}><AlertCircle size={14} /> {errores[campo]}</small>
    );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content producto-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Añadir Stock</h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <p style={{ color: "#9E9E9E", fontSize: "0.75rem", marginTop: "-0.3rem" }}>
            Crea un nuevo lote para el producto. El stock se suma al stock disponible.
          </p>

          <div className="form-group">
            <label>Producto *</label>
            <select name="productoId" value={form.productoId} onChange={handleChange} required disabled={loading}>
              <option value="">Seleccionar</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
            {errorEn("productoId")}
          </div>

          <div className="form-group">
            <label>Proveedor *</label>
            <select name="proveedorId" value={form.proveedorId} onChange={handleChange} required disabled={loading}>
              <option value="">Seleccionar</option>
              {proveedores.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
            {errorEn("proveedorId")}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label>Cantidad *</label>
              <input
                name="cantidad"
                type="number"
                step="1"
                min="1"
                value={form.cantidad}
                onChange={handleChange}
                placeholder="Ej: 50"
                required
              />
              {errorEn("cantidad")}
            </div>
            <div className="form-group">
              <label>Costo unitario (Bs) *</label>
              <input
                name="precio_compra"
                type="number"
                step="0.01"
                min="0.01"
                value={form.precio_compra}
                onChange={handleChange}
                placeholder="Ej: 12.50"
                required
              />
              {errorEn("precio_compra")}
            </div>
          </div>

          <div className="form-group" style={{ maxWidth: "220px" }}>
            <label>Vencimiento *</label>
            <input
              name="fecha_vencimiento"
              type="date"
              value={form.fecha_vencimiento}
              onChange={handleChange}
              required
            />
            {errorEn("fecha_vencimiento")}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn" disabled={loading}>Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StockFormModal;
