import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import ProveedoresTable from "../components/ProveedoresTable";
import ProveedorFormModal from "../components/ProveedorFormModal";
import { getProveedores, createProveedor, updateProveedor } from "../../../services/proveedorService";
import { useToast } from "../../../components/ui/ToastContainer";

const Proveedores = () => {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProveedor, setEditingProveedor] = useState(null);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const loadProveedores = async () => {
    setLoading(true);
    try {
      const data = await getProveedores();
      setProveedores(data);
    } catch (err) {
      showToast("Error al cargar proveedores: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProveedores();
  }, []);

  const filteredProveedores = proveedores.filter(p =>
    p.nombre.toLowerCase().includes(search.toLowerCase()) ||
    (p.ci && p.ci.toString().includes(search)) ||
    (p.telefono && p.telefono.toString().includes(search))
  );

  const handleSave = async (data) => {
    try {
      if (editingProveedor) {
        await updateProveedor(editingProveedor.id, data);
        showToast("Proveedor actualizado correctamente", "success");
      } else {
        await createProveedor(data);
        showToast("Proveedor creado correctamente", "success");
      }
      await loadProveedores();
      setShowModal(false);
      setEditingProveedor(null);
    } catch (err) {
      showToast("Error: " + err.message, "error");
    }
  };

  return (
    <div className="proveedores-page">
      <h1 className="page-title">Proveedores</h1>
      <div className="proveedores-header-actions">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input type="text" placeholder="Buscar por nombre, CI o teléfono..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
          {search && <button className="search-clear" onClick={() => setSearch("")}>✕</button>}
        </div>
        <button className="btn" onClick={() => setShowModal(true)}>+ Nuevo Proveedor</button>
      </div>
      {loading && <p>Cargando...</p>}
      <ProveedoresTable proveedores={filteredProveedores} onEdit={(p) => { setEditingProveedor(p); setShowModal(true); }} />
      {showModal && <ProveedorFormModal onClose={() => { setShowModal(false); setEditingProveedor(null); }} onSave={handleSave} editingProveedor={editingProveedor} />}
    </div>
  );
};

export default Proveedores;