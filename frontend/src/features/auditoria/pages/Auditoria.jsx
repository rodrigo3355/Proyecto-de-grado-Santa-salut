import {useState, useEffect} from "react";
import {Search, Shield} from "lucide-react";
import {getAuditoria} from "../../../services/auditoriaService";
import {useToast} from "../../../components/ui/ToastContainer";

const Auditoria = () => {
    const [search, setSearch] = useState("");
    const [registros, setRegistros] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagina, setPagina] = useState(1);
    const [total, setTotal] = useState(0);
    const limite = 200;
    const {showToast} = useToast();

    const load = async (p = 1) => {
        setLoading(true);
        try {
            const res = await getAuditoria(p, limite);
            setRegistros(res.data);
            setTotal(res.total);
            setPagina(res.pagina);
        } catch (err) {
            showToast("Error al cargar auditoría: " + err.message, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const totalPaginas = Math.ceil(total / limite);

    const filtrados = registros.filter(r =>
        r.usuario.toLowerCase().includes(search.toLowerCase()) ||
        r.accion.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="auditoria-page">
            <h1 className="page-title">Auditoría</h1>

            <div className="auditoria-header-actions">
                <div className="search-wrapper">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Buscar por usuario o acción..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="search-input"
                    />
                    {search && (
                        <button className="search-clear" onClick={() => setSearch("")}>✕</button>
                    )}
                </div>
                <span className="total-registros">{total} registros</span>
            </div>

            {loading && <p className="loading-text">Cargando...</p>}

            {!loading && filtrados.length === 0 && (
                <p className="empty-text">No se encontraron registros de auditoría.</p>
            )}

            {!loading && filtrados.length > 0 && (
                <>
                    <div className="auditoria-table-wrapper">
                        <table className="data-table auditoria-table">
                            <thead>
                            <tr>
                                <th>Usuario</th>
                                <th>Acción</th>
                                <th>Fecha</th>
                            </tr>
                            </thead>
                            <tbody>
                            {filtrados.map(r => (
                                <tr key={r.id}>
                                    <td>
                      <span className="auditoria-usuario">
                        <Shield size={14} />
                          {r.usuario}
                      </span>
                                    </td>
                                    <td>{r.accion}</td>
                                    <td className="auditoria-fecha">
                                        {new Date(r.fecha).toLocaleString("es-BO")}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPaginas > 1 && (
                        <div className="paginacion">
                            <button disabled={pagina <= 1} onClick={() => load(pagina - 1)}>
                                ← Anterior
                            </button>
                            <span>Página {pagina} de {totalPaginas}</span>
                            <button disabled={pagina >= totalPaginas} onClick={() => load(pagina + 1)}>
                                Siguiente →
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Auditoria;