import { useState, useEffect } from "react";
import { X, AlertCircle } from "lucide-react";

const UserFormModal = ({ onClose, onSave, editingUser }) => {
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    rolId: 2,
    activo: true,
    baneado: false,
  });
  const [errores, setErrores] = useState({});

  useEffect(() => {
    if (editingUser) {
      setForm({
        nombre: editingUser.nombre || "",
        email: editingUser.email || "",
        password: "",
        rolId: editingUser.rolTexto === "administrador" ? 1 : 2,
        activo: editingUser.activo ?? true,
        baneado: editingUser.baneado ?? false,
      });
    }
  }, [editingUser]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    if (errores[name]) setErrores({ ...errores, [name]: "" });
  };

  const validar = () => {
    const nuevos = {};
    if (!form.nombre.trim()) nuevos.nombre = "El nombre es obligatorio";
    if (!editingUser && !form.password) {
      nuevos.password = "La contraseña es obligatoria";
    } else if (form.password && form.password.length < 6) {
      nuevos.password = "La contraseña debe tener al menos 6 caracteres";
    }
    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validar()) onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content usuario-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editingUser ? "Editar Usuario" : "Nuevo Usuario"}</h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre *</label>
            <input name="nombre" value={form.nombre} onChange={handleChange} required autoFocus />
            {errores.nombre && <small style={{ color: "#ef4444" }}><AlertCircle size={14} />{errores.nombre}</small>}
          </div>
          <div className="form-group">
            <label>Email (opcional)</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Contraseña *</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} required />
            {editingUser && <small style={{ color: "#9E9E9E" }}>Debe escribir una nueva contraseña</small>}
            {errores.password && <small style={{ color: "#ef4444" }}><AlertCircle size={14} />{errores.password}</small>}
          </div>
          <div className="form-group">
            <label>Rol</label>
            <select name="rolId" value={form.rolId} onChange={handleChange}>
              <option value={1}>Administrador</option>
              <option value={2}>Cajero</option>
            </select>
          </div>
          <div className="form-group checkbox-group">
            <label><input type="checkbox" name="activo" checked={form.activo} onChange={handleChange} /> Activo</label>
          </div>
          <div className="form-group checkbox-group">
            <label><input type="checkbox" name="baneado" checked={form.baneado} onChange={handleChange} /> Baneado</label>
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

export default UserFormModal;