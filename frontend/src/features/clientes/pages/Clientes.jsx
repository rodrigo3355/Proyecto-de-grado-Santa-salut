
import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import ClientsTable from "../components/ClientsTable";
import ClientFormModal from "../components/ClientFormModal";
import AbonarModal from "../components/AbonarModal";
import CuentaCorrienteModal from "../components/CuentaCorrienteModal";
import {
  getClientes,
  createCliente,
  updateCliente
} from "../../../services/clienteService";
import { useToast } from "../../../components/ui/ToastContainer";

const Clientes = () => {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showAbonarModal, setShowAbonarModal] = useState(false);
  const [showCuentaModal, setShowCuentaModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();

  const loadClientes = async () => {
    setLoading(true);

    try {
      const data = await getClientes();
      setClientes(data);
    } catch (err) {
      showToast("Error al cargar clientes: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClientes();
  }, []);

  const filteredClientes = clientes.filter((c) =>
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    (c.ci && c.ci.toString().includes(search))
  );

  const handleSave = async (clienteData) => {
    try {
      if (editingClient) {
        await updateCliente(editingClient.id, clienteData);
        showToast("Cliente actualizado correctamente", "success");
      } else {
        await createCliente(clienteData);
        showToast("Cliente creado correctamente", "success");
      }

      await loadClientes();
      setShowModal(false);
      setEditingClient(null);
    } catch (err) {
      const errorMsg =
        err.status === 409
          ? "Ya existe un cliente con este CI."
          : err.message;

      showToast("Error: " + errorMsg, "error");
    }
  };

  const handleEdit = (cliente) => {
    setEditingClient(cliente);
    setShowModal(true);
  };

  const handleAbonar = (cliente) => {
    setSelectedClient(cliente);
    setShowAbonarModal(true);
  };

  const handleAbonoExitoso = async () => {
    await loadClientes();
    setShowAbonarModal(false);
    setSelectedClient(null);
    showToast("Abono registrado correctamente", "success");
  };

  const handleVerCuenta = (cliente) => {
    setSelectedClient(cliente);
    setShowCuentaModal(true);
  };

  return (
    <div className="clientes-page">
      <h1 className="page-title">Clientes</h1>

      <div className="clientes-header-actions">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />

          <input
            type="text"
            placeholder="Buscar por nombre o CI..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />

          {search && (
            <button
              className="search-clear"
              onClick={() => setSearch("")}
              type="button"
            >
              ✕
            </button>
          )}
        </div>

        <button
          className="btn"
          onClick={() => setShowModal(true)}
          type="button"
        >
          + Nuevo Cliente
        </button>
      </div>

      {loading && <p>Cargando...</p>}

      <ClientsTable
        clientes={filteredClientes}
        onEdit={handleEdit}
        onAbonar={handleAbonar}
        onVerCuenta={handleVerCuenta}
      />

      {showModal && (
        <ClientFormModal
          onClose={() => {
            setShowModal(false);
            setEditingClient(null);
          }}
          onSave={handleSave}
          editingClient={editingClient}
        />
      )}

      {showAbonarModal && selectedClient && (
        <AbonarModal
          cliente={selectedClient}
          onClose={() => {
            setShowAbonarModal(false);
            setSelectedClient(null);
          }}
          onAbonoExitoso={handleAbonoExitoso}
        />
      )}

      {showCuentaModal && selectedClient && (
        <CuentaCorrienteModal
          cliente={selectedClient}
          onClose={() => {
            setShowCuentaModal(false);
            setSelectedClient(null);
          }}
        />
      )}
    </div>
  );
};

export default Clientes;
