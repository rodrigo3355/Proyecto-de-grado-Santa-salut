import { useState, useEffect } from "react";
import { X, AlertCircle } from "lucide-react";

const CategoriaFormModal = ({ onClose, onSave, editingCategoria }) => {
  const [form, setForm] = useState({ nombre: "", descripcion: "" });
  const [errores, setErrores] = useState({});

  useEffect(() => {
    if (editingCategoria) {
      setForm({
        nombre: editingCategoria.nombre || "",
        descripcion: editingCategoria.descripcion || "",
      });
    }
  }, [editingCategoria]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errores[name]) setErrores({ ...errores, [name]: "" });
  };

  const validar = () => {
    const nuevos = {};
    if (!form.nombre.trim()) nuevos.nombre = "El nombre es obligatorio";
    else if (form.nombre.trim().length > 100) nuevos.nombre = "Máximo 100 caracteres";
    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validar()) {
      onSave({
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || "",
      });
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content categoria-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editingCategoria ? "Editar Categoría" : "Nueva Categoría"}</h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre *</label>
            <input name="nombre" value={form.nombre} onChange={handleChange} required autoFocus />
            {errores.nombre && <small style={{ color: "#ef4444" }}><AlertCircle size={14} /> {errores.nombre}</small>}
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows="3" />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoriaFormModal;
