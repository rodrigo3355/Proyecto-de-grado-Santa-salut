
import { useState, useEffect } from "react";
import {
  Search,
  Package,
  CalendarDays,
  CheckCircle2,
  AlertTriangle,
  PackageX,
  CalendarClock,
  CalendarX,
} from "lucide-react";

import StockTable from "../components/StockTable";
import StockNotifications from "../components/StockNotifications";
import StockFormModal from "../components/StockFormModal";

import {
  getInventarios,
  createInventario,
} from "../../../services/inventarioService";

import { useToast } from "../../../components/ui/ToastContainer";
import { useAuth } from "../../../context/AuthContext";
import { fechaInputAISO } from "../../../utils/fechas";

const Stock = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [activeTab, setActiveTab] = useState("stock");
  const [activeCategory, setActiveCategory] = useState("normal");

  const loadData = async () => {
    setLoading(true);

    try {
      const data = await getInventarios();

      const mapped = Array.isArray(data)
        ? data.map((item, index) => ({
            id: item.id || index + 1,
            nombre: item.nombre || "Producto sin nombre",
            stock: Number(item.cantidadDisponible) || 0,
            expiry: item.fechaVencimiento || null,
            supplier: item.proveedorNombre || "—",
          }))
        : [];

      setProducts(mapped);
      setError(null);
    } catch (err) {
      setError(err.message || "No se pudo cargar el inventario");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddStock = async (form) => {
    if (!isAdmin) {
      showToast("No tienes permisos para modificar el stock", "error");
      return;
    }

    try {
      await createInventario({
        productoId: Number(form.productoId),
        proveedorId: Number(form.proveedorId),
        costoUnitario: Number(form.precio_compra),
        cantidadInicial: Number(form.cantidad),
        cantidadDisponible: Number(form.cantidad),
        fechaVencimiento: fechaInputAISO(form.fecha_vencimiento),
      });

      showToast("Stock agregado correctamente", "success");
      setShowModal(false);
      await loadData();
    } catch (err) {
      showToast("Error al agregar stock: " + err.message, "error");
    }
  };

  const filteredProducts = products.filter((p) =>
    p.nombre.toLowerCase().includes(search.toLowerCase())
  );

  // Normalizar fecha para comparar solamente el día.
  const getDaysToExpiry = (product) => {
    if (!product.expiry) return null;

    const expiryDate = new Date(
      String(product.expiry).slice(0, 10) + "T00:00:00"
    );

    if (Number.isNaN(expiryDate.getTime())) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Math.round(
      (expiryDate.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
    );
  };

  // Clasificación de existencias.
  const normalStock = filteredProducts.filter(
    (p) => p.stock > 4
  );

  const lowStock = filteredProducts.filter(
    (p) => p.stock > 0 && p.stock <= 4
  );

  const emptyStock = filteredProducts.filter(
    (p) => p.stock <= 0
  );

  // Los vencimientos se clasifican únicamente en lotes con stock.
  const productsWithStock = filteredProducts.filter(
    (p) => p.stock > 0
  );

  const normalExpiry = productsWithStock.filter((p) => {
    const days = getDaysToExpiry(p);
    return days === null || days > 5;
  });

  const soonExpiry = productsWithStock.filter((p) => {
    const days = getDaysToExpiry(p);
    return days !== null && days >= 1 && days <= 5;
  });

  const expiredProducts = productsWithStock.filter((p) => {
    const days = getDaysToExpiry(p);
    return days !== null && days <= 0;
  });

  const categories = {
    stock: [
      {
        id: "normal",
        label: "Normal",
        icon: CheckCircle2,
        count: normalStock.length,
        products: normalStock,
        variant: "normal",
      },
      {
        id: "low",
        label: "Stock bajo",
        icon: AlertTriangle,
        count: lowStock.length,
        products: lowStock,
        variant: "low",
      },
      {
        id: "empty",
        label: "Sin stock",
        icon: PackageX,
        count: emptyStock.length,
        products: emptyStock,
        variant: "empty",
      },
    ],
    expiry: [
      {
        id: "normal",
        label: "Normal",
        icon: CheckCircle2,
        count: normalExpiry.length,
        products: normalExpiry,
        variant: "normal",
      },
      {
        id: "soon",
        label: "Próximos a vencer",
        icon: CalendarClock,
        count: soonExpiry.length,
        products: soonExpiry,
        variant: "warning",
      },
      {
        id: "expired",
        label: "Vencidos",
        icon: CalendarX,
        count: expiredProducts.length,
        products: expiredProducts,
        variant: "expired",
      },
    ],
  };

  const currentCategories = categories[activeTab];

  const selectedCategory =
    currentCategories.find((category) => category.id === activeCategory) ||
    currentCategories[0];

  const changeTab = (tab) => {
    setActiveTab(tab);
    setActiveCategory("normal");
  };

  return (
    <div className="stock-page">
      <div className="stock-page-heading">
        <div>
          <h1 className="page-title">Gestión de Stock</h1>
          <p className="stock-subtitle">
            Control de existencias y fechas de vencimiento
          </p>
        </div>
      </div>

      <div className="stock-header-actions">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />

          <input
            type="text"
            placeholder="Buscar producto por nombre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />

          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearch("")}
              aria-label="Limpiar búsqueda"
            >
              ✕
            </button>
          )}
        </div>

        {isAdmin && (
          <button
            className="btn"
            onClick={() => setShowModal(true)}
          >
            + Añadir Stock
          </button>
        )}
      </div>

      <StockNotifications products={filteredProducts} />

      {loading && (
        <div className="stock-loading">
          Cargando inventario...
        </div>
      )}

      {error && (
        <div className="stock-error">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="stock-tabs-container">

          {/* PESTAÑAS PRINCIPALES */}
          <div className="stock-main-tabs">
            <button
              className={`stock-main-tab ${
                activeTab === "stock" ? "active" : ""
              }`}
              onClick={() => changeTab("stock")}
            >
              <Package size={19} />
              <span>Existencias</span>
            </button>

            <button
              className={`stock-main-tab ${
                activeTab === "expiry" ? "active" : ""
              }`}
              onClick={() => changeTab("expiry")}
            >
              <CalendarDays size={19} />
              <span>Vencimientos</span>
            </button>
          </div>

          {/* SUBCATEGORÍAS */}
          <div className="stock-category-tabs">
            {currentCategories.map((category) => {
              const Icon = category.icon;

              return (
                <button
                  key={category.id}
                  className={`stock-category-tab ${
                    activeCategory === category.id ? "active" : ""
                  } ${category.variant}`}
                  onClick={() => setActiveCategory(category.id)}
                >
                  <Icon size={17} />

                  <span>{category.label}</span>

                  <span className="category-count">
                    {category.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* TABLA SELECCIONADA */}
          <div className="stock-selected-content">
            <StockTable
              products={selectedCategory.products}
              title={selectedCategory.label}
              description={
                activeTab === "stock"
                  ? "Productos clasificados según su cantidad disponible."
                  : "Lotes clasificados según su fecha de vencimiento."
              }
              type={activeTab}
              variant={selectedCategory.variant}
            />
          </div>
        </div>
      )}

      {showModal && (
        <StockFormModal
          onClose={() => setShowModal(false)}
          onSave={handleAddStock}
        />
      )}
    </div>
  );
};

export default Stock;
