import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import ProductsTable from "../components/ProductsTable";
import ProductFormModal from "../components/ProductFormModal";
import { getProductos, createProducto, createProductoConStock, updateProducto } from "../../../services/productoService";
import { getCategorias } from "../../../services/categoriaService";
import { useToast } from "../../../components/ui/ToastContainer";
import { useAuth } from "../../../context/AuthContext";

const Productos = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [productosData, categoriasData] = await Promise.all([
        getProductos(),
        getCategorias(),
      ]);
      setProducts(Array.isArray(productosData) ? productosData : []);
      setCategorias(Array.isArray(categoriasData) ? categoriasData : []);
    } catch (err) {
      showToast("Error al cargar datos: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = products.filter((p) =>
    p.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (formData) => {
    if (!isAdmin) {
      showToast("No tienes permisos para modificar productos", "error");
      return;
    }
    try {
      if (editingProduct) {
        await updateProducto(editingProduct.id, {
          categoriaId: formData.categoriaId,
          nombre: formData.nombre,
          descripcion: formData.descripcion || "",
          precioVenta: formData.precio_venta,
        });
        showToast("Producto actualizado correctamente", "success");
      } else {
        const producto = {
          categoriaId: formData.categoriaId,
          nombre: formData.nombre,
          descripcion: formData.descripcion || "",
          precioVenta: formData.precio_venta,
        };
        const hayStock = ["cantidad_inicial", "precio_compra", "proveedorId", "fecha_vencimiento"]
          .some((campo) => formData[campo] !== "" && formData[campo] != null);

        if (hayStock) {
          // Una sola transacción en backend: si falla el lote, no queda el producto creado.
          await createProductoConStock(producto, {
            proveedorId: formData.proveedorId,
            precio_compra: formData.precio_compra,
            cantidad_inicial: formData.cantidad_inicial,
            fecha_vencimiento: formData.fecha_vencimiento,
          });
        } else {
          await createProducto(producto);
        }
        showToast("Producto creado correctamente", "success");
      }

      await loadData();
      setShowModal(false);
      setEditingProduct(null);
    } catch (err) {
      const errorMsg = err.status === 409
          ? "Ya existe un producto con este nombre o código de barras."
          : err.message;
      showToast("Error: " + errorMsg, "error");
    }
  };

  const handleEdit = (product) => {
    if (!isAdmin) {
      showToast("No tienes permisos para editar productos", "error");
      return;
    }
    setEditingProduct(product);
    setShowModal(true);
  };

  return (
    <div className="productos-page">
      <h1 className="page-title">Productos</h1>
      <div className="productos-header-actions">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Buscar producto por nombre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          {search && <button className="search-clear" onClick={() => setSearch("")}>✕</button>}
        </div>
        {isAdmin && (
          <button className="btn" onClick={() => setShowModal(true)}>
            + Nuevo Producto
          </button>
        )}
      </div>
      {loading && <p>Cargando...</p>}
      <ProductsTable products={filteredProducts} onEdit={handleEdit} isAdmin={isAdmin} />
      {showModal && (
        <ProductFormModal
          onClose={() => {
            setShowModal(false);
            setEditingProduct(null);
          }}
          onSave={handleSave}
          product={editingProduct}
          categorias={categorias}
        />
      )}
    </div>
  );
};

export default Productos;