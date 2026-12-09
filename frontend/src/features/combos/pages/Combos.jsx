import { useState, useEffect } from "react";
import CombosTable from "../components/CombosTable";
import ComboFormModal from "../components/ComboFormModal";

const Combos = () => {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedCombo, setSelectedCombo] = useState(null);
  const [combos, setCombos] = useState([]);

  useEffect(() => {
    loadCombos();
  }, []);

  const loadCombos = () => {
    const stored = JSON.parse(localStorage.getItem("combos")) || [];
    setCombos(stored);
  };

  const saveCombos = (newCombos) => {
    localStorage.setItem("combos", JSON.stringify(newCombos));
    setCombos(newCombos);
  };

  const handleSave = (combo) => {
    let newCombos;
    if (combo.id) {
      newCombos = combos.map((c) => (c.id === combo.id ? combo : c));
    } else {
      newCombos = [...combos, { ...combo, id: Date.now() }];
    }
    saveCombos(newCombos);
    setShowModal(false);
    setSelectedCombo(null);
  };

  const handleDelete = (id) => {
    if (confirm("¿Eliminar combo?")) {
      saveCombos(combos.filter((c) => c.id !== id));
    }
  };

  const handleToggle = (id) => {
    saveCombos(
      combos.map((c) =>
        c.id === id ? { ...c, activo: !c.activo } : c
      )
    );
  };

  const filteredCombos = combos.filter((c) =>
    c.nombre.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="combos-page">
      <h1 className="page-title">Gestión de Combos</h1>
      <div className="combos-header-actions">
        <div className="search-container-full">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Buscar combo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input-full"
          />
        </div>
        <button className="btn" onClick={() => setShowModal(true)}>
          + Nuevo Combo
        </button>
      </div>
      <CombosTable
        combos={filteredCombos}
        onEdit={(c) => {
          setSelectedCombo(c);
          setShowModal(true);
        }}
        onDelete={handleDelete}
        onToggle={handleToggle}
      />
      {showModal && (
        <ComboFormModal
          combo={selectedCombo}
          onClose={() => {
            setShowModal(false);
            setSelectedCombo(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default Combos;

// Añadir el import de Search al inicio
import { Search } from "lucide-react";