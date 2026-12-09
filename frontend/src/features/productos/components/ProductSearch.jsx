import { Search } from "lucide-react";

const ProductSearch = ({ search, setSearch }) => {
  return (
    <div className="search-container-full">
      <Search size={18} className="search-icon" />
      <input
        type="text"
        placeholder="Buscar producto por nombre..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-input-full"
      />
    </div>
  );
};

export default ProductSearch;