import { Edit, Trash2 } from "lucide-react";
import ComboStatusBadge from "./ComboStatusBadge";

const CombosTable = ({ combos, onEdit, onDelete, onToggle }) => {
  return (
    <div className="combos-table-wrapper">
      <table className="data-table combos-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Precio</th>
            <th>Vigencia</th>
            <th>Estado</th>
            <th>Activo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {combos.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.nombre}</td>
              <td>Bs {c.precio}</td>
              <td>{c.fechaInicio ? `${c.fechaInicio} → ${c.fechaFin}` : "Fijo"}</td>
              <td><ComboStatusBadge combo={c} /></td>
              <td>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={c.activo}
                    onChange={() => onToggle(c.id)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </td>
              <td className="actions-cell">
                <button
                  className="action-btn edit"
                  onClick={() => onEdit(c)}
                  title="Editar combo"
                >
                  <Edit size={16} />
                </button>
                <button
                  className="action-btn delete"
                  onClick={() => onDelete(c.id)}
                  title="Eliminar combo"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CombosTable;