const ComboStatusBadge = ({ combo }) => {
  const today = new Date();

  if (!combo.activo) {
    return <span className="badge status-paused">Pausado</span>;
  }
  if (!combo.fechaInicio) {
    return <span className="badge status-active">Activo</span>;
  }
  const start = new Date(combo.fechaInicio);
  const end = new Date(combo.fechaFin);
  if (today < start) {
    return <span className="badge status-scheduled">Programado</span>;
  }
  if (today > end) {
    return <span className="badge status-expired">Vencido</span>;
  }
  return <span className="badge status-active">Activo</span>;
};

export default ComboStatusBadge;