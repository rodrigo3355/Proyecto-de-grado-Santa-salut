import { Calendar, TrendingUp, TrendingDown } from "lucide-react";

const StatsSalesChart = ({ data, total, dias = 7 }) => {
    if (!data || data.length === 0) {
        return (
            <div className="stats-chart-empty">
                <Calendar size={40} />
                <p>No hay ventas registradas en este período</p>
            </div>
        );
    }

    const max = Math.max(...data.map(d => Number(d.total)), 1);
    const diasSemana = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

    const mitad = Math.floor(data.length / 2);
    const totalAnterior = data.slice(0, mitad).reduce((acc, d) => acc + Number(d.total), 0);
    const totalActual = data.slice(mitad).reduce((acc, d) => acc + Number(d.total), 0);
    const tendencia = totalActual - totalAnterior;
    const tendenciaTexto = tendencia > 0 ? "↑" : tendencia < 0 ? "↓" : "→";

    return (
        <div className="stats-chart-card">
            <div className="chart-header">
                <div className="chart-titles">
                    <h3>Ventas {dias === 7 ? "últimos 7 días" : "últimos 30 días"}</h3>
                    <span className="chart-total">Total: Bs {total.toFixed(2)}</span>
                </div>
                <div className={`chart-tendencia ${tendencia > 0 ? "positiva" : tendencia < 0 ? "negativa" : "neutral"}`}>
                    {tendencia > 0 ? <TrendingUp size={18} /> : tendencia < 0 ? <TrendingDown size={18} /> : null}
                    <span>{tendenciaTexto} {Math.abs(tendencia).toFixed(2)}</span>
                </div>
            </div>
            <div className="chart-container">
                <div className="chart-bars">
                    {data.map((item, index) => {
                        const valor = Number(item.total);
                        const altura = (valor / max) * 100;
                        const fecha = new Date(item.dia);
                        const label = dias === 7 ? diasSemana[fecha.getDay()] : `${fecha.getDate()}/${fecha.getMonth()+1}`;
                        return (
                            <div key={index} className="bar-wrapper">
                                <div className="bar" style={{ height: `${Math.max(altura, 4)}%` }} title={`${label}: Bs ${valor.toFixed(2)}`}>
                                    <span className="bar-value">{valor.toFixed(0)}</span>
                                </div>
                                <div className="bar-label">{label}</div>
                            </div>
                        );
                    })}
                </div>
                <div className="chart-grid-lines">
                    <div className="grid-line" style={{ bottom: "0%" }}>0</div>
                    <div className="grid-line" style={{ bottom: "50%" }}>{Math.round(max/2)}</div>
                    <div className="grid-line" style={{ bottom: "100%" }}>{Math.round(max)}</div>
                </div>
            </div>
            <div className="chart-footer">
                <span>Última actualización: {new Date().toLocaleDateString()}</span>
            </div>
        </div>
    );
};

export default StatsSalesChart;