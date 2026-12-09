import { Search } from "lucide-react";

const ProvidersHeader = ({ search, setSearch }) => {
  return (
    <div className="search-container-full">
      <Search size={18} className="search-icon" />
      <input
        type="text"
        placeholder="Buscar proveedor por nombre..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-input-full"
      />
    </div>
  );
};

export default ProvidersHeader;