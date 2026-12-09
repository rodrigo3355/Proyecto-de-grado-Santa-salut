const UsersHeader = ({ search, setSearch, onAdd }) => {
  return (
    <div className="users-header">
      <input
        type="text"
        placeholder="Buscar por nombre o email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <button className="btn" onClick={onAdd}>+ Nuevo Usuario</button>
    </div>
  );
};

export default UsersHeader;