const StatsTopProducts = ({ productos, titulo, tipo = "mas" }) => {
    if (!productos || productos.length === 0) {
        return (
            <div className="stats-top-card empty">
                <h3>{titulo}</h3>
                <p className="empty-message">No hay datos suficientes</p>
            </div>
        );
    }

    const max = Math.max(...productos.map(p => p.ventas), 1);

    return (
        <div className="stats-top-card">
            <h3>
                {titulo}
                <span className="badge-count">{productos.length}</span>
            </h3>
            <div className="top-products-list">
                {productos.map((p, index) => {
                    const rank = index + 1;
                    const width = (p.ventas / max) * 100;
                    const isTop3 = rank <= 3;
                    return (
                        <div key={index} className="top-product-item">
                            <div className="product-rank">
                                <span className={`rank-badge ${isTop3 ? `rank-${rank}` : "rank-other"}`}>
                                    #{rank}
                                </span>
                            </div>
                            <div className="product-info">
                                <span className="product-name">{p.nombre}</span>
                                <span className="product-sales">{p.ventas} uds.</span>
                            </div>
                            <div className="product-bar-bg">
                                <div className={`product-bar ${isTop3 ? "top" : "other"}`} style={{ width: `${Math.max(width, 2)}%` }}></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default StatsTopProducts;