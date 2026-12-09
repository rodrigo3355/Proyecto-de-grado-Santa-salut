import { Eye } from "lucide-react";

const TablaHistorial = ({
    ventas,
    onVerDetalle,
    onAnular = null,
    esSoloLectura = false,
}) => {
    if (!ventas || ventas.length === 0) {
        return (
            <div className="empty-history">
                <span>📭</span>
                <p>No hay ventas registradas</p>
            </div>
        );
    }

    const formatearFecha = (fechaStr) => {
        try {
            const fecha = new Date(fechaStr);
            if (isNaN(fecha.getTime())) return fechaStr;
            return fecha.toLocaleString();
        } catch {
            return fechaStr;
        }
    };

    const formatearTotal = (total) => {
        if (total === null || total === undefined) return "0.00";
        const numero = typeof total === 'number' ? total : Number(total);
        if (isNaN(numero)) return "0.00";
        return numero.toFixed(2);
    };

    const esVentaDelDia = (fecha) => {
        const hoy = new Date();
        const venta = new Date(fecha);
        return venta.getFullYear() === hoy.getFullYear() &&
            venta.getMonth() === hoy.getMonth() &&
            venta.getDate() === hoy.getDate();
    };

    return (
        <div className="historial-table-wrapper">
            <div className="table-responsive">
                <table className="data-table historial-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Fecha</th>
                            <th>Cliente</th>
                            <th>Total</th>
                            <th>Método</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ventas.map((v) => (
                            <tr key={v.id} className={v.estado === "Anulada" ? "venta-anulada" : ""}>
                                <td>{v.id}</td>
                                <td>{formatearFecha(v.fecha)}</td>
                                <td>{v.clienteNombre || "Cliente general"}</td>
                                <td>Bs {formatearTotal(v.total)}</td>
                                <td>{v.metodoPago || "—"}</td>
                                <td>
                                    <span className={`estado-badge estado-${v.estado?.toLowerCase() || "borrador"}`}>
                                        {v.estado || "Borrador"}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className="ver-detalle-btn"
                                        onClick={() => onVerDetalle(v)}
                                        title="Ver detalles"
                                    >
                                        <Eye size={16} />
                                    </button>

                                    {onAnular && v.estado === "Completada" && esVentaDelDia(v.fecha) && (
                                        <button
                                            className="anular-btn"
                                            onClick={() => onAnular(v)}
                                            title="Anular venta (solo hoy)"
                                        >
                                            Anular
                                        </button>
                                    )}

                                    {v.estado === "Anulada" && (
                                        <span className="anulada-label">Anulada</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TablaHistorial;