import { Search } from "lucide-react";

const StockHeader = ({ search, setSearch }) => {
  return (
    <div className="stock-header">
      <div className="search-container">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder="Buscar producto por nombre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>
    </div>
  );
};

export default StockHeader;