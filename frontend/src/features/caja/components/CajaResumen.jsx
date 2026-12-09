import { Wallet, TrendingUp, Calendar, Clock } from "lucide-react";

const CajaResumen = ({ caja }) => {
  const montoInicial = Number(caja.montoInicial) || 0;
  const ventas = Number(caja.ventas) || 0;
  const egresos = Number(caja.egresos) || 0;
  const totalSistema = montoInicial + ventas - egresos;

  return (
    <div className="caja-resumen-card">
      <div className="resumen-header">
        <div className="resumen-title">
          <Wallet size={24} />
          <h2>Caja Abierta</h2>
        </div>
        <div className="estado-badge abierta">🟢 Activa</div>
      </div>
      <div className="resumen-grid">
        <div className="resumen-item">
          <span className="item-icon">👤</span>
          <div>
            <span className="item-label">Usuario</span>
            <span className="item-value">{caja.usuario}</span>
          </div>
        </div>
        <div className="resumen-item">
          <span className="item-icon">🎭</span>
          <div>
            <span className="item-label">Rol</span>
            <span className="item-value">{caja.rol}</span>
          </div>
        </div>
        <div className="resumen-item">
          <Calendar size={18} />
          <div>
            <span className="item-label">Fecha</span>
            <span className="item-value">{caja.fecha}</span>
          </div>
        </div>
        <div className="resumen-item">
          <Clock size={18} />
          <div>
            <span className="item-label">Hora Apertura</span>
            <span className="item-value">{caja.horaApertura}</span>
          </div>
        </div>
        <div className="resumen-item highlight">
          <span className="item-icon">💰</span>
          <div>
            <span className="item-label">Monto Inicial</span>
            <span className="item-value">Bs {montoInicial}</span>
          </div>
        </div>
        <div className="resumen-item highlight">
          <TrendingUp size={18} />
          <div>
            <span className="item-label">Ventas</span>
            <span className="item-value">Bs {ventas}</span>
          </div>
        </div>
        <div className="resumen-item total">
          <span className="item-icon">📊</span>
          <div>
            <span className="item-label">Total Sistema</span>
            <span className="item-value">Bs {totalSistema}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CajaResumen;