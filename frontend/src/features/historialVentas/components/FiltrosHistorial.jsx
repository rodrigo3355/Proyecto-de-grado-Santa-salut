import { Search, Calendar } from "lucide-react";

const FiltrosHistorial = ({
  search,
  setSearch,
  fechaDesde,
  setFechaDesde,
  fechaHasta,
  setFechaHasta,
}) => {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', alignItems: 'flex-end' }}>
      <div style={{ flex: 2, minWidth: '250px', position: 'relative' }}>
        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9E9E9E' }} />
        <input
          type="text"
          placeholder="Buscar por ID, cliente o total..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', padding: '0.7rem 1rem 0.7rem 2.5rem', background: '#1C1C1E', border: '1px solid rgba(209,209,209,0.2)', borderRadius: '48px', color: 'white' }}
        />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#1C1C1E', padding: '0.3rem 1rem', borderRadius: '48px', border: '1px solid rgba(209,209,209,0.2)' }}>
        <Calendar size={16} style={{ color: '#9E9E9E' }} />
        <input type="date" value={fechaDesde} onChange={(e) => setFechaDesde(e.target.value)} style={{ background: 'transparent', border: 'none', padding: '0.5rem 0', color: 'white' }} />
        <span style={{ color: '#9E9E9E' }}>—</span>
        <Calendar size={16} style={{ color: '#9E9E9E' }} />
        <input type="date" value={fechaHasta} onChange={(e) => setFechaHasta(e.target.value)} style={{ background: 'transparent', border: 'none', padding: '0.5rem 0', color: 'white' }} />
        {(fechaDesde || fechaHasta) && (
          <button onClick={() => { setFechaDesde(""); setFechaHasta(""); }} style={{ background: 'rgba(255,193,7,0.2)', border: 'none', borderRadius: '30px', padding: '0.3rem 0.8rem', color: '#FFC107', cursor: 'pointer' }}>
            Limpiar
          </button>
        )}
      </div>
    </div>
  );
};

export default FiltrosHistorial;