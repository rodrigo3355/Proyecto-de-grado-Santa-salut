import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import TablaHistorial from "../components/TablaHistorial";
import DetalleVentaModal from "../components/DetalleVentaModal";
import AnularModal from "../components/AnularModal";
import { useAuth } from "../../../context/AuthContext";
import {anularVenta, getVenta, getVentas} from "../../../services/ventaService";
import { useToast } from "../../../components/ui/ToastContainer";

const HistorialVentas = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === "admin";
    const { showToast } = useToast();

    const [activeTab, setActiveTab] = useState("dia");
    const [ventas, setVentas] = useState([]);
    const [ventasDelDia, setVentasDelDia] = useState([]);
    const [ventasAnuladas, setVentasAnuladas] = useState([]);
    const [filteredVentas, setFilteredVentas] = useState([]);
    const [search, setSearch] = useState("");
    const [fechaDesde, setFechaDesde] = useState("");
    const [fechaHasta, setFechaHasta] = useState("");
    const [selectedVenta, setSelectedVenta] = useState(null);
    const [ventaAnular, setVentaAnular] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const cargarVentas = async () => {
        setLoading(true);
        try {
            const data = await getVentas();
            const completadas = data.filter(v => v.estado === "Completada" || v.estado === "Anulada");
            const ordenadas = completadas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
            setVentas(ordenadas);
            setFilteredVentas(ordenadas);

            const hoy = new Date().toLocaleDateString();
            const hoyVentas = ordenadas.filter(v => new Date(v.fecha).toLocaleDateString() === hoy);
            setVentasDelDia(hoyVentas);

            const anuladas = ordenadas.filter(v => v.estado === "Anulada");
            setVentasAnuladas(anuladas);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarVentas();
    }, []);

    useEffect(() => {
        if (activeTab !== "general") return;
        let resultado = ventas;
        if (search.trim()) {
            const term = search.toLowerCase();
            resultado = resultado.filter(v =>
                String(v.id).includes(term) ||
                (v.cliente?.nombre || "").toLowerCase().includes(term) ||
                String(v.total).includes(term)
            );
        }
        if (fechaDesde) {
            const desde = new Date(fechaDesde);
            desde.setHours(0, 0, 0, 0);
            resultado = resultado.filter(v => new Date(v.fecha) >= desde);
        }
        if (fechaHasta) {
            const hasta = new Date(fechaHasta);
            hasta.setHours(23, 59, 59, 999);
            resultado = resultado.filter(v => new Date(v.fecha) <= hasta);
        }
        setFilteredVentas(resultado);
    }, [search, fechaDesde, fechaHasta, ventas, activeTab]);

    const verDetalle = async (venta) => {
        try {
            const data = await getVenta(venta.id);
            setSelectedVenta(data);
        } catch (err) {
            showToast("Error al cargar detalle: " + err.message, "error");
        }
    };

    const handleAnular = async (ventaId, motivo) => {
        console.log("Enviando anulación:", { ventaId, motivo });
        try {
            await anularVenta(ventaId, motivo);
            showToast("Venta anulada correctamente", "success");
            await cargarVentas();
            setVentaAnular(null);
        } catch (err) {
            console.error("Error al anular:", err);
            showToast("Error al anular: " + err.message, "error");
            throw err;
        }
    };

    return (
        <div className="historial-page">
            <h1 className="page-title">Historial de Ventas</h1>

            <div className="historial-tabs">
                <button className={activeTab === "dia" ? "active" : ""} onClick={() => setActiveTab("dia")}>
                    Ventas del día
                </button>
                <button className={activeTab === "general" ? "active" : ""} onClick={() => setActiveTab("general")}>
                    Historial completo
                </button>
                <button className={activeTab === "anuladas" ? "active" : ""} onClick={() => setActiveTab("anuladas")}>
                    Anuladas
                </button>
            </div>

            {loading && <p className="loading-text">Cargando...</p>}
            {error && <p className="error-text">{error}</p>}

            {activeTab === "dia" && (
                <TablaHistorial
                    ventas={ventasDelDia}
                    onVerDetalle={verDetalle}
                    onAnular={isAdmin ? setVentaAnular : null}
                />
            )}

            {activeTab === "general" && (
                <>
                    <div className="filtros-container">
                        <div className="search-wrapper">
                            <Search size={18} className="search-icon" />
                            <input
                                type="text"
                                placeholder="Buscar por ID, cliente o total..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="search-input"
                            />
                            {search && (
                                <button className="search-clear" onClick={() => setSearch("")}>
                                    ✕
                                </button>
                            )}
                        </div>
                        <div className="date-filters">
                            <input type="date" value={fechaDesde} onChange={(e) => setFechaDesde(e.target.value)} />
                            <span>—</span>
                            <input type="date" value={fechaHasta} onChange={(e) => setFechaHasta(e.target.value)} />
                            {(fechaDesde || fechaHasta) && (
                                <button className="btn-clear" onClick={() => { setFechaDesde(""); setFechaHasta(""); }}>
                                    Limpiar
                                </button>
                            )}
                        </div>
                    </div>
                    <TablaHistorial
                        ventas={filteredVentas}
                        onVerDetalle={verDetalle}
                        esSoloLectura={true}
                    />
                </>
            )}

            {activeTab === "anuladas" && (
                <TablaHistorial
                    ventas={ventasAnuladas}
                    onVerDetalle={verDetalle}
                    esSoloLectura={true}
                />
            )}

            {selectedVenta && (
                <DetalleVentaModal venta={selectedVenta} onClose={() => setSelectedVenta(null)} />
            )}

            {ventaAnular && (
                <AnularModal
                    venta={ventaAnular}
                    onClose={() => setVentaAnular(null)}
                    onConfirm={handleAnular}
                    showToast={showToast}
                />
            )}
        </div>
    );
};

export default HistorialVentas;