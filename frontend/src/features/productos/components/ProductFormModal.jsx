import { useState, useEffect } from "react";
import { X, AlertCircle } from "lucide-react";
import { getProveedores } from "../../../services/proveedorService";

const ProductFormModal = ({ onClose, onSave, product, categorias }) => {
  const [form, setForm] = useState({
    categoriaId: "",
    nombre: "",
    descripcion: "",
    precio_venta: "",
    cantidad_inicial: "",
    precio_compra: "",
    proveedorId: "",
    fecha_vencimiento: "",
  });
  const [errores, setErrores] = useState({});
  const [proveedores, setProveedores] = useState([]);
  const [loadingProveedores, setLoadingProveedores] = useState(false);

  useEffect(() => {
    const loadProveedores = async () => {
      setLoadingProveedores(true);
      try {
        const data = await getProveedores();
        setProveedores(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error al cargar proveedores:", error);
      } finally {
        setLoadingProveedores(false);
      }
    };
    loadProveedores();
  }, []);

  useEffect(() => {
    if (product) {
      setForm({
        categoriaId: product.categoriaId || "",
        nombre: product.nombre || "",
        descripcion: product.descripcion || "",
        precio_venta: product.precio_venta || "",
        cantidad_inicial: "",
        precio_compra: "",
        proveedorId: "",
        fecha_vencimiento: "",
      });
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errores[name]) setErrores({ ...errores, [name]: "" });
  };

  const validar = () => {
    const nuevos = {};
    if (!form.nombre.trim()) nuevos.nombre = "El nombre es obligatorio";
    if (!form.categoriaId) nuevos.categoriaId = "Seleccione una categoría";
    if (!form.precio_venta || Number(form.precio_venta) <= 0) {
      nuevos.precio_venta = "El precio de venta debe ser mayor a 0";
    }

    // El bloque es opcional, pero si se empieza a llenar, el backend exige los 4 campos.
    if (!product) {
      const hayStock = ["cantidad_inicial", "precio_compra", "proveedorId", "fecha_vencimiento"]
        .some((campo) => form[campo] !== "" && form[campo] != null);

      if (hayStock) {
        if (!form.cantidad_inicial || Number(form.cantidad_inicial) <= 0) {
          nuevos.cantidad_inicial = "La cantidad debe ser mayor a 0";
        }
        if (!form.precio_compra || Number(form.precio_compra) <= 0) {
          nuevos.precio_compra = "El precio de compra debe ser mayor a 0";
        }
        if (!form.proveedorId) nuevos.proveedorId = "Seleccione un proveedor";
        if (!form.fecha_vencimiento) nuevos.fecha_vencimiento = "Elija la fecha de vencimiento";
      }
    }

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
          <h2>{product ? "Editar Producto" : "Nuevo Producto"}</h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label>Nombre *</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} required autoFocus />
              {errorEn("nombre")}
            </div>
            <div className="form-group">
              <label>Categoría *</label>
              <select name="categoriaId" value={form.categoriaId} onChange={handleChange} required>
                <option value="">Seleccionar</option>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                ))}
              </select>
              {errorEn("categoriaId")}
            </div>
          </div>

          <div className="form-group">
            <label>Descripción</label>
            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows="2" />
          </div>

          <div className="form-group" style={{ maxWidth: "200px" }}>
            <label>Precio venta (Bs) *</label>
            <input name="precio_venta" type="number" step="0.01" min="0.01" value={form.precio_venta} onChange={handleChange} required />
            {errorEn("precio_venta")}
          </div>

          {!product && (
            <>
              <hr style={{ borderColor: "rgba(255,193,7,0.3)", margin: "1rem 0" }} />
              <h4 style={{ color: "#FFC107", marginBottom: "0.5rem" }}>Stock inicial (opcional)</h4>
              <p style={{ color: "#9E9E9E", fontSize: "0.75rem", marginTop: "-0.3rem" }}>
                Si completas este bloque, todos sus campos son obligatorios. Producto y stock se guardan juntos.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="form-group">
                  <label>Cantidad</label>
                  <input
                    name="cantidad_inicial"
                    type="number"
                    step="1"
                    min="1"
                    value={form.cantidad_inicial}
                    onChange={handleChange}
                    placeholder="Ej: 100"
                  />
                  {errorEn("cantidad_inicial")}
                </div>
                <div className="form-group">
                  <label>Precio compra (Bs)</label>
                  <input
                    name="precio_compra"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.precio_compra}
                    onChange={handleChange}
                    placeholder="Ej: 50.00"
                  />
                  {errorEn("precio_compra")}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="form-group">
                  <label>Proveedor</label>
                  <select name="proveedorId" value={form.proveedorId} onChange={handleChange} disabled={loadingProveedores}>
                    <option value="">Seleccionar</option>
                    {proveedores.map(p => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                  {loadingProveedores && <span style={{ fontSize: "0.7rem", color: "#9E9E9E" }}>Cargando...</span>}
                  {errorEn("proveedorId")}
                </div>
                <div className="form-group">
                  <label>Vencimiento</label>
                  <input
                    name="fecha_vencimiento"
                    type="date"
                    value={form.fecha_vencimiento}
                    onChange={handleChange}
                  />
                  {errorEn("fecha_vencimiento")}
                </div>
              </div>
            </>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
