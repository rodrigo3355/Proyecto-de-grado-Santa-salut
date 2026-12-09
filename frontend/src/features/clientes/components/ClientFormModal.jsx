import { useState, useEffect } from "react";
import { X, AlertCircle } from "lucide-react";

const ClientFormModal = ({ onClose, onSave, editingClient }) => {
  const [form, setForm] = useState({ nombre: "", ci: "", telefono: "" });
  const [errores, setErrores] = useState({});

  useEffect(() => {
    if (editingClient) {
      setForm({
        nombre: editingClient.nombre || "",
        ci: editingClient.ci || "",
        telefono: editingClient.telefono || "",
      });
    }
  }, [editingClient]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errores[name]) setErrores({ ...errores, [name]: "" });
  };

  const validar = () => {
    const nuevos = {};
    if (!form.nombre.trim()) nuevos.nombre = "El nombre es obligatorio";
    if (!form.ci.trim()) nuevos.ci = "El CI es obligatorio";
    else if (form.ci.length < 6) nuevos.ci = "El CI debe tener al menos 6 caracteres";
    const telefonoRegex = /^[+]?[\d\s-]{7,19}$/;
    if (!form.telefono?.trim()) nuevos.telefono = "El teléfono es obligatorio";
    else if (!telefonoRegex.test(form.telefono.trim())) nuevos.telefono = "Teléfono inválido. Solo números, espacios, guiones y prefijo + opcional (7-20 caracteres)";
    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validar()) onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content cliente-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editingClient ? "Editar Cliente" : "Nuevo Cliente"}</h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre *</label>
            <input name="nombre" value={form.nombre} onChange={handleChange} required autoFocus />
            {errores.nombre && <small style={{ color: "#ef4444" }}><AlertCircle size={14} style={{ display: "inline", marginRight: "4px" }} />{errores.nombre}</small>}
          </div>
          <div className="form-group">
            <label>CI *</label>
            <input name="ci" value={form.ci} onChange={handleChange} required />
            {errores.ci && <small style={{ color: "#ef4444" }}><AlertCircle size={14} style={{ display: "inline", marginRight: "4px" }} />{errores.ci}</small>}
          </div>
          <div className="form-group">
            <label>Teléfono *</label>
            <input name="telefono" value={form.telefono} onChange={handleChange} required placeholder="Ej: 77712345 o +59177712345" />
            {errores.telefono && <small style={{ color: "#ef4444" }}><AlertCircle size={14} style={{ display: "inline", marginRight: "4px" }} />{errores.telefono}</small>}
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

export default ClientFormModal;