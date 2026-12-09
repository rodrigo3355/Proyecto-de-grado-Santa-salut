const StatsCards = ({ data }) => {
    const cards = [
        { label: "Ventas Hoy", value: `Bs ${data.ventasHoy}`, icon: "💰", color: "yellow" },
        { label: "Ventas del Mes", value: `Bs ${data.ventasMes}`, icon: "📅", color: "blue" },
        { label: "Clientes con deuda", value: data.clientesDeuda, icon: "👥", color: "red" },
        { label: "Stock bajo", value: data.productosBajoStock, icon: "⚠️", color: "orange" }
    ];

    return (
        <div className="stats-cards-grid">
            {cards.map((card, idx) => (
                <div key={idx} className={`stat-card stat-card-${card.color}`}>
                    <div className="stat-icon">{card.icon}</div>
                    <div className="stat-info">
                        <span className="stat-label">{card.label}</span>
                        <span className="stat-value">{card.value}</span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default StatsCards;