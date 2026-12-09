
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ShoppingCart,
  Users,
  Package,
  Tag,
  Truck,
  Warehouse,
  Wallet,
  BarChart,
  UsersRound,
  LogOut,
  History,
  ClipboardList
} from "lucide-react";

const Sidebar = ({ compact = false }) => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";

  const linkClass = "sidebar-link";

  return (
    <div className={`sidebar-inner ${compact ? "sidebar-inner-compact" : ""}`}>

      <h1 className="logo">
        {compact ? (
          <span>S</span>
        ) : (
          <>Santa <span>Salut</span></>
        )}
      </h1>

      {!compact && (
        <div className="user-info">
          <span className="user-name">{user?.name}</span>
          <span className="user-role">({user?.role})</span>
        </div>
      )}

      <nav>
        <ul>
          <li>
            <NavLink to="/dashboard/ventas" className={linkClass} title="Ventas">
              <ShoppingCart size={20} strokeWidth={1.8} />
              <span className="sidebar-link-text">Ventas</span>
            </NavLink>
          </li>

          <li>
            <NavLink to="/dashboard/clientes" className={linkClass} title="Clientes">
              <Users size={20} strokeWidth={1.8} />
              <span className="sidebar-link-text">Clientes</span>
            </NavLink>
          </li>

          <li>
            <NavLink to="/dashboard/productos" className={linkClass} title="Productos">
              <Package size={20} strokeWidth={1.8} />
              <span className="sidebar-link-text">Productos</span>
            </NavLink>
          </li>

          {isAdmin && (
            <li>
              <NavLink to="/dashboard/categorias" className={linkClass} title="Categorías">
                <Tag size={20} strokeWidth={1.8} />
                <span className="sidebar-link-text">Categorías</span>
              </NavLink>
            </li>
          )}

          {isAdmin && (
            <li>
              <NavLink to="/dashboard/proveedores" className={linkClass} title="Proveedores">
                <Truck size={20} strokeWidth={1.8} />
                <span className="sidebar-link-text">Proveedores</span>
              </NavLink>
            </li>
          )}

          <li>
            <NavLink to="/dashboard/stock" className={linkClass} title="Stock">
              <Warehouse size={20} strokeWidth={1.8} />
              <span className="sidebar-link-text">Stock</span>
            </NavLink>
          </li>

          <li>
            <NavLink to="/dashboard/caja" className={linkClass} title="Caja">
              <Wallet size={20} strokeWidth={1.8} />
              <span className="sidebar-link-text">Caja</span>
            </NavLink>
          </li>

          {isAdmin && (
            <li>
              <NavLink to="/dashboard/stats" className={linkClass} title="Estadísticas">
                <BarChart size={20} strokeWidth={1.8} />
                <span className="sidebar-link-text">Estadísticas</span>
              </NavLink>
            </li>
          )}

          {isAdmin && (
            <li>
              <NavLink to="/dashboard/usuarios" className={linkClass} title="Usuarios">
                <UsersRound size={20} strokeWidth={1.8} />
                <span className="sidebar-link-text">Usuarios</span>
              </NavLink>
            </li>
          )}

          {isAdmin && (
            <li>
              <NavLink to="/dashboard/historial-ventas" className={linkClass} title="Historial de Ventas">
                <History size={20} strokeWidth={1.8} />
                <span className="sidebar-link-text">Historial de Ventas</span>
              </NavLink>
            </li>
          )}

          {isAdmin && (
            <li>
              <NavLink to="/dashboard/auditoria" className={linkClass} title="Auditoría">
                <ClipboardList size={20} strokeWidth={1.8} />
                <span className="sidebar-link-text">Auditoría</span>
              </NavLink>
            </li>
          )}
        </ul>
      </nav>

      <button
        className="logout-btn"
        onClick={logout}
        title="Cerrar sesión"
        type="button"
      >
        <LogOut size={20} strokeWidth={1.8} />
        <span className="sidebar-link-text">Cerrar sesión</span>
      </button>

    </div>
  );
};

export default Sidebar;
