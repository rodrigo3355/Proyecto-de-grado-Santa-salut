import { useState, useEffect } from "react";

const ComboFormModal = ({ combo, onClose, onSave }) => {
  const [form, setForm] = useState({
    nombre: "",
    precio: "",
    fechaInicio: "",
    fechaFin: "",
    activo: true,
  });

  useEffect(() => {
    if (combo) setForm(combo);
  }, [combo]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleFixed = (checked) => {
    if (checked) {
      setForm({
        ...form,
        fechaInicio: "",
        fechaFin: "",
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nombre || !form.precio) {
      alert("Complete nombre y precio");
      return;
    }
    onSave(form);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content combo-modal">
        <h2>{combo ? "Editar Combo" : "Nuevo Combo"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre</label>
            <input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Precio</label>
            <input
              name="precio"
              type="number"
              step="0.01"
              value={form.precio}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Fecha inicio</label>
            <input
              type="date"
              name="fechaInicio"
              value={form.fechaInicio}
              onChange={handleChange}
              disabled={!form.fechaInicio && form.fechaInicio === "" ? false : false}
            />
          </div>
          <div className="form-group">
            <label>Fecha fin</label>
            <input
              type="date"
              name="fechaFin"
              value={form.fechaFin}
              onChange={handleChange}
            />
          </div>
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={!form.fechaInicio}
                onChange={(e) => handleFixed(e.target.checked)}
              />
              Combo fijo
            </label>
          </div>
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="activo"
                checked={form.activo}
                onChange={handleChange}
              />
              Activo
            </label>
          </div>
          <div className="actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ComboFormModal;