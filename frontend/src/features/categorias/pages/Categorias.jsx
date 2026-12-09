import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import CategoriasTable from "../components/CategoriasTable";
import CategoriaFormModal from "../components/CategoriaFormModal";
import { getCategorias, createCategoria, updateCategoria } from "../../../services/categoriaService";
import { useToast } from "../../../components/ui/ToastContainer";
import { useAuth } from "../../../context/AuthContext";

const Categorias = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [search, setSearch] = useState("");
  const [categorias, setCategorias] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCategoria, setEditingCategoria] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const loadCategorias = async () => {
    setLoading(true);
    try {
      const data = await getCategorias();
      setCategorias(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast("Error al cargar categorías: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategorias();
  }, []);

  const filteredCategorias = categorias.filter((c) =>
    c.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (data) => {
    if (!isAdmin) {
      showToast("No tienes permisos para modificar categorías", "error");
      return;
    }
    try {
      if (editingCategoria) {
        await updateCategoria(editingCategoria.id, data);
        showToast("Categoría actualizada correctamente", "success");
      } else {
        await createCategoria(data);
        showToast("Categoría creada correctamente", "success");
      }
      await loadCategorias();
      setShowModal(false);
      setEditingCategoria(null);
    } catch (err) {
      const mensaje = err.status === 409 || err.status === 500
        ? "Ya existe una categoría con ese nombre."
        : err.message;
      showToast("Error: " + mensaje, "error");
    }
  };

  return (
    <div className="categorias-page">
      <h1 className="page-title">Categorías</h1>
      <div className="categorias-header-actions">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Buscar categoría..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          {search && <button className="search-clear" onClick={() => setSearch("")}>✕</button>}
        </div>
        {isAdmin && (
          <button className="btn" onClick={() => setShowModal(true)}>+ Nueva Categoría</button>
        )}
      </div>
      {loading && <p>Cargando...</p>}
      <CategoriasTable
        categorias={filteredCategorias}
        onEdit={(c) => { setEditingCategoria(c); setShowModal(true); }}
        isAdmin={isAdmin}
      />
      {showModal && (
        <CategoriaFormModal
          onClose={() => { setShowModal(false); setEditingCategoria(null); }}
          onSave={handleSave}
          editingCategoria={editingCategoria}
        />
      )}
    </div>
  );
};

export default Categorias;
