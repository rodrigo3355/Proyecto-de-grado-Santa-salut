import { useState } from "react";
import PendientesTabla from "../components/PendientesTabla";
import HistorialTabla from "../components/HistorialTabla";

const Cobros = () => {
  const [activeTab, setActiveTab] = useState("pendientes");
  const [refreshKey, setRefreshKey] = useState(0);

  const refreshData = () => setRefreshKey(prev => prev + 1);

  return (
    <div className="cobros-page">
      <h1 className="page-title">Gestión de Cobros</h1>
      <div className="cobros-tabs">
        <button
          className={activeTab === "pendientes" ? "active" : ""}
          onClick={() => setActiveTab("pendientes")}
        >
          Deudas Pendientes
        </button>
        <button
          className={activeTab === "historial" ? "active" : ""}
          onClick={() => setActiveTab("historial")}
        >
          Historial de Pagos
        </button>
      </div>
      <div className="tab-content">
        {activeTab === "pendientes" && (
          <PendientesTabla key={refreshKey} onPagoExitoso={refreshData} />
        )}
        {activeTab === "historial" && (
          <HistorialTabla key={refreshKey} />
        )}
      </div>
    </div>
  );
};

export default Cobros;