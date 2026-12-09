import { Search } from "lucide-react";

const ClientsHeader = ({ search, setSearch, onAdd }) => {
  return (
    <div className="clients-header">
      <div className="search-container">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder="Buscar cliente por nombre o CI..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>
      <button className="btn" onClick={onAdd}>
        + Nuevo Cliente
      </button>
    </div>
  );
};

export default ClientsHeader;