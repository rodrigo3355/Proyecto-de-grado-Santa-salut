import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import UsersTable from "../components/UsersTable";
import UserFormModal from "../components/UserFormModal";
import { getUsuarios, createUsuario, updateUsuario } from "../../../services/usuarioService";
import { useToast } from "../../../components/ui/ToastContainer";

const Usuarios = () => {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsuarios();
      setUsers(data);
    } catch (err) {
      showToast("Error al cargar usuarios: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = users.filter(u =>
    u.nombre.toLowerCase().includes(search.toLowerCase()) ||
    (u.email && u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSave = async (data) => {
    try {
      if (editingUser) {
        await updateUsuario(editingUser.id, data);
        showToast("Usuario actualizado correctamente", "success");
      } else {
        await createUsuario(data);
        showToast("Usuario creado correctamente", "success");
      }
      await loadUsers();
      setShowModal(false);
      setEditingUser(null);
    } catch (err) {
      showToast("Error: " + err.message, "error");
    }
  };

  return (
    <div className="usuarios-page">
      <h1 className="page-title">Usuarios</h1>
      <div className="usuarios-header-actions">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input type="text" placeholder="Buscar por nombre o email..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
          {search && <button className="search-clear" onClick={() => setSearch("")}>✕</button>}
        </div>
        <button className="btn" onClick={() => setShowModal(true)}>+ Nuevo Usuario</button>
      </div>
      {loading && <p>Cargando...</p>}
      <UsersTable users={filteredUsers} onEdit={(u) => { setEditingUser(u); setShowModal(true); }} />
      {showModal && <UserFormModal onClose={() => { setShowModal(false); setEditingUser(null); }} onSave={handleSave} editingUser={editingUser} />}
    </div>
  );
};

export default Usuarios;