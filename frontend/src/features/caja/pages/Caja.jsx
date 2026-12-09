import {useState, useEffect, useCallback} from "react";
import {useAuth} from "../../../context/AuthContext";
import AperturaModal from "../components/AperturaModal";
import CierreModal from "../components/CierreModal";
import CajaResumen from "../components/CajaResumen";
import CajaHistorial from "../components/CajaHistorial";
import {
    getCajaSessions,
    createCajaSession,
    cerrarCajaSession,
    getCajaActiva,
    ensureCajaPrincipal
} from "../../../services/cajaService";
import {useToast} from "../../../components/ui/ToastContainer";

const Caja = () => {
    const {user} = useAuth();
    const [cajaActual, setCajaActual] = useState(null);
    const [historial, setHistorial] = useState([]);
    const [showApertura, setShowApertura] = useState(false);
    const [showCierre, setShowCierre] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const {showToast} = useToast();

    // Administradores y cajeros pueden gestionar caja
    const puedeGestionarCaja = user?.role === "admin" || user?.role === "caja";

    const cargarDatosCaja = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const sessions = await getCajaSessions();
            const activa = await getCajaActiva();

            if (activa) {
                setCajaActual({
                    id: activa.id,
                    usuario: user?.name || "Sistema",
                    rol: user?.role,
                    montoInicial: Number(activa.montoInicial) || 0,
                    fecha: new Date(activa.fechaApertura).toLocaleDateString(),
                    horaApertura: new Date(activa.fechaApertura).toLocaleTimeString(),
                    ventas: Number(activa.totalIngresos) || 0,
                    egresos: Number(activa.totalEgresos) || 0,
                });
            } else {
                setCajaActual(null);
            }

            const historialFormateado = sessions.map(s => ({
                id: s.id,
                fecha: new Date(s.fechaApertura).toLocaleDateString(),
                usuario: s.usuarioNombre || "Sistema",
                horaApertura: new Date(s.fechaApertura).toLocaleTimeString(),
                horaCierre: s.fechaCierre ? new Date(s.fechaCierre).toLocaleTimeString() : "-",
                montoInicial: Number(s.montoInicial) || 0,
                ventas: Number(s.totalIngresos) || 0,
                montoFinal: Number(s.montoFinal) || 0,
                egresos: Number(s.totalEgresos) || 0,
                diferencia: (Number(s.montoFinal) || 0) - ((Number(s.montoInicial) || 0) + (Number(s.totalIngresos) || 0) - (Number(s.totalEgresos) || 0)),
                estado: s.estado,
            }));
            setHistorial(historialFormateado);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        cargarDatosCaja();
    }, [cargarDatosCaja]);

    const abrirCaja = async (data) => {
        try {
            const caja = await ensureCajaPrincipal();
            await createCajaSession({
                cajaId: caja.id,
                montoInicial: Number(data.montoInicial),
                fechaApertura: new Date().toISOString(),
            });
            await cargarDatosCaja();
            setShowApertura(false);
            showToast("Caja abierta correctamente", "success");
        } catch (err) {
            showToast("Error al abrir caja: " + err.message, "error");
        }
    };

    const cerrarCaja = async (data) => {
        try {
            if (!cajaActual) {
                showToast("No hay caja abierta para cerrar", "warning");
                return;
            }
            await cerrarCajaSession(cajaActual.id, {montoFinal: data.montoFinal});
            await cargarDatosCaja();
            setShowCierre(false);
            showToast("Caja cerrada correctamente", "success");
        } catch (err) {
            showToast("Error al cerrar caja: " + err.message, "error");
        }
    };

    return (

        <div className="caja-page">
            <h1 className="page-title">Gestión de Caja</h1>
            <button className="btn-verificar-caja" onClick={cargarDatosCaja} style={{marginLeft: 12, fontSize: 14}}>
                ↻ Recargar
            </button>
            {loading && <p>Cargando...</p>}
            {error && <p style={{color: "red"}}>{error}</p>}

            {!cajaActual && puedeGestionarCaja && (
                <div className="caja-empty-state">
                    <p>No hay una caja abierta</p>
                    <button className="btn" onClick={() => setShowApertura(true)}>
                        Abrir Caja
                    </button>
                </div>
            )}

            {cajaActual && (
                <>
                    <CajaResumen caja={cajaActual}/>
                    {puedeGestionarCaja && (
                        <button className="btn btn-danger" onClick={() => setShowCierre(true)}>
                            Cerrar Caja
                        </button>
                    )}
                </>
            )}

            <CajaHistorial historial={historial}/>

            {showApertura && (
                <AperturaModal
                    onClose={() => setShowApertura(false)}
                    onSave={abrirCaja}
                    showToast={showToast}
                />
            )}

            {showCierre && cajaActual && (
                <CierreModal
                    caja={cajaActual}

                    egresos={cajaActual.egresos || 0}
                    showToast={showToast}

                    onClose={() => setShowCierre(false)}
                    onSave={cerrarCaja}
                />
            )}
        </div>
    );
};

export default Caja;