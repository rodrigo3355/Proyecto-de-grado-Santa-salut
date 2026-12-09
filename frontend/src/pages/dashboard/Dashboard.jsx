
import { Outlet, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Sidebar from "../../components/layout/Sidebar";
import StockNotifications from "../../features/stock/components/StockNotifications";
import { getProductosDisponibles } from "../../services/inventarioService";

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const location = useLocation();

  // Modo compacto exclusivamente en la pantalla de ventas
  const compactSidebar = location.pathname === "/dashboard/ventas";

  const loadProducts = async () => {
    setLoading(true);

    try {
      const data = await getProductosDisponibles();

      const mapped = Array.isArray(data)
        ? data.map((item) => ({
            id: item.productoId || item.id,
            nombre: item.nombre,
            stock: item.cantidadDisponible || 0,
            expiry: item.fechaVencimiento || null,
            supplier: "—",
          }))
        : [];

      setProducts(mapped);
      setError(null);
    } catch (err) {
      setError(err.message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();

    const interval = setInterval(loadProducts, 30000);

    return () => clearInterval(interval);
  }, []);

  // Cerrar menú móvil al cambiar de sección
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className={`dashboard ${compactSidebar ? "dashboard--sales" : ""}`}>

      <button
        className="menu-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        type="button"
      >
        ☰
      </button>

      <div
        className={`sidebar ${sidebarOpen ? "open" : ""} ${
          compactSidebar ? "sidebar--compact" : ""
        }`}
      >
        <Sidebar compact={compactSidebar} />
      </div>

      <div className="dashboard-content">

        {loading && <p>Cargando notificaciones...</p>}

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <StockNotifications products={products} />

        <Outlet />

      </div>
    </div>
  );
};

export default Dashboard;
