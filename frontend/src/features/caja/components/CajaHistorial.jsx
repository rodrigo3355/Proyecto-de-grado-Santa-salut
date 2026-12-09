const CajaHistorial = ({ historial }) => {
    return (
        <div className="caja-historial">
            <h3>Historial de Cajas</h3>
            <div className="historial-table-wrapper">
                <table className="data-table historial-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Usuario</th>
                            <th>Apertura</th>
                            <th>Cierre</th>
                            <th>Inicial</th>
                            <th>Ventas</th>
                            <th>Final</th>
                            <th>Diferencia</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {historial.map((c) => {
                            const diferencia = Number(c.diferencia) || 0;
                            const esPositiva = diferencia > 0;
                            const esNegativa = diferencia < 0;
                            return (
                                <tr key={c.id}>
                                    <td>{c.fecha}</td>
                                    <td>{c.usuario}</td>
                                    <td>{c.horaApertura}</td>
                                    <td>{c.horaCierre}</td>
                                    <td>Bs {Number(c.montoInicial).toFixed(2)}</td>
                                    <td>Bs {Number(c.ventas).toFixed(2)}</td>
                                    <td>Bs {Number(c.montoFinal).toFixed(2)}</td>
                                    <td style={{ 
                                        color: esPositiva ? "#4ade80" : esNegativa ? "#ef4444" : "#ffc107",
                                        fontWeight: "bold"
                                    }}>
                                        {esPositiva ? "+" : ""}{diferencia.toFixed(2)}
                                    </td>
                                    <td>
                                        <span className={`badge ${c.estado === "Abierto" ? "status-active" : "status-paused"}`}>
                                            {c.estado || "—"}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CajaHistorial;