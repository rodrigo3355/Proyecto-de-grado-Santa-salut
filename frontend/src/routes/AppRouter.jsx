import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../components/ui/ToastContainer";
import Login from "../pages/auth/Login/Login";
import Dashboard from "../pages/dashboard/Dashboard";
import ProtectedRoute from "./ProtectedRoute";

import Ventas from "../features/ventas/Pages/ventas.jsx";
import Clientes from "../features/clientes/pages/Clientes";
import Productos from "../features/productos/pages/Productos";
import Categorias from "../features/categorias/pages/Categorias";
import Proveedores from "../features/proveedores/pages/Proveedores";
import Stock from "../features/stock/pages/Stock";
import Stats from "../features/stats/pages/Stats";
import Caja from "../features/caja/pages/Caja";
import Usuarios from "../features/usuarios/pages/Usuarios";
import HistorialVentas from "../features/historialVentas/pages/HistorialVentas";
import Auditoria from "../features/auditoria/pages/Auditoria";

const AppRouter = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}>
              <Route index element={<Navigate to="ventas" />} />
              <Route path="ventas" element={<Ventas />} />
              <Route path="clientes" element={<Clientes />} />
              {/* Productos accesible para todos */}
              <Route path="productos" element={<Productos />} />
              <Route path="categorias" element={<ProtectedRoute allowedRoles={["admin"]}><Categorias /></ProtectedRoute>} />
              <Route path="proveedores" element={<ProtectedRoute allowedRoles={["admin"]}><Proveedores /></ProtectedRoute>} />
              <Route path="stock" element={<Stock />} />
              <Route path="stats" element={<ProtectedRoute allowedRoles={["admin"]}><Stats /></ProtectedRoute>} />
              <Route path="caja" element={<Caja />} />
              <Route path="usuarios" element={<ProtectedRoute allowedRoles={["admin"]}><Usuarios /></ProtectedRoute>} />
              <Route path="historial-ventas" element={<ProtectedRoute allowedRoles={["admin"]}><HistorialVentas /></ProtectedRoute>} />
              <Route path="auditoria" element={<ProtectedRoute allowedRoles={["admin"]}><Auditoria /></ProtectedRoute>} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRouter;