import { useState, useEffect, useCallback } from "react";
import StatsCards from "../components/StatsCards";
import StatsSalesChart from "../components/StatsSalesChart";
import StatsTopProducts from "../components/StatsTopProducts";
import { getEstadisticas, getVentasUltimosDias } from "../../../services/reporteService";

const Stats = () => {
    const [stats, setStats] = useState(null);
    const [ventasData, setVentasData] = useState([]);
    const [dias, setDias] = useState(7);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const cargarDatos = useCallback(async (diasParam) => {
        setLoading(true);
        try {
            const [estadisticas, ventas] = await Promise.all([
                getEstadisticas(),
                getVentasUltimosDias(diasParam)
            ]);
            setStats(estadisticas);
            setVentasData(ventas);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargarDatos(dias);
    }, [dias, cargarDatos]);

    const handleCambiarDias = (nuevosDias) => {
        setDias(nuevosDias);
    };

    if (loading) return <div className="loading-stats">Cargando estadísticas...</div>;
    if (error) return (
        <div className="error-stats">
            <p>Error al cargar estadísticas</p>
            <button className="btn" onClick={() => cargarDatos(dias)}>Reintentar</button>
        </div>
    );
    if (!stats) return <div className="empty-stats">No hay datos disponibles</div>;

    const kpis = {
        ventasHoy: stats.ventasHoy || 0,
        ventasMes: stats.ventasMes || 0,
        clientesDeuda: stats.clientesDeuda || 0,
        productosBajoStock: stats.stockBajo || 0,
    };

    const masVendidos = stats.totalTop || [];
    const menosVendidos = stats.menosVendidos || [];

    return (
        <div className="stats-page">
            <h1 className="page-title">Estadísticas</h1>
            <StatsCards data={kpis} />
            <div className="stats-chart-section">
                <div className="chart-header">
                    <h2>Ventas</h2>
                    <div className="toggle-dias">
                        <button className={dias === 7 ? "active" : ""} onClick={() => handleCambiarDias(7)}>
                            Última semana
                        </button>
                        <button className={dias === 30 ? "active" : ""} onClick={() => handleCambiarDias(30)}>
                            Último mes
                        </button>
                    </div>
                </div>
                <StatsSalesChart data={ventasData} total={ventasData.reduce((acc, d) => acc + Number(d.total), 0)} dias={dias} />
            </div>
            <div className="stats-top-grid">
                <StatsTopProducts productos={masVendidos} titulo="Productos más vendidos" tipo="mas" />
                <StatsTopProducts productos={menosVendidos} titulo="Productos menos vendidos" tipo="menos" />
            </div>
        </div>
    );
};

export default Stats;