
import { useState, useEffect } from "react";
import { Search } from "lucide-react";

const VentaSearch = ({ productosCatalogo, onAdd }) => {
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState([]);

  useEffect(() => {
    if (search.trim().length < 2) {
      setFiltered([]);
      return;
    }

    const term = search.toLowerCase().trim();

    const results = productosCatalogo.filter((producto) =>
      producto.nombre?.toLowerCase().includes(term)
    );

    setFiltered(results.slice(0, 10));

  }, [search, productosCatalogo]);

  return (
    <div className="venta-search-card">
      <div className="search-input-wrapper">
        <Search size={18} className="search-icon" />

        <input
          type="text"
          placeholder="Buscar producto (mínimo 2 caracteres)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length > 0 && (
        <div className="search-results">
          {filtered.map((producto) => (
            <div
              key={producto.productoId}
              className="result-item"
              onClick={() => onAdd(producto)}
            >
              <span className="result-name">
                {producto.nombre}
              </span>

              <span className="result-price">
                Bs {Number(producto.precioVenta).toFixed(2)}
              </span>

              <span className="result-stock">
                Stock: {producto.cantidadDisponible}
              </span>
            </div>
          ))}
        </div>
      )}

      {search.trim().length >= 2 && filtered.length === 0 && (
        <div className="search-no-results">
          No se encontraron productos disponibles.
        </div>
      )}
    </div>
  );
};

export default VentaSearch;
