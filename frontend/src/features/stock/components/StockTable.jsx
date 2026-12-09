
import {
  Package,
  AlertTriangle,
  CalendarClock,
  CalendarX,
  CheckCircle2,
} from "lucide-react";

const StockTable = ({
  products = [],
  title,
  description,
  type = "stock",
  variant = "normal",
}) => {
  const getDaysToExpiry = (product) => {
    if (!product.expiry) return null;

    const expiryDate = new Date(
      String(product.expiry).slice(0, 10) + "T00:00:00"
    );

    if (Number.isNaN(expiryDate.getTime())) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Math.round(
      (expiryDate.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
    );
  };

  const getStatus = (product) => {
    if (type === "stock") {
      if (product.stock <= 0) {
        return {
          text: "Sin stock",
          class: "status-critical",
        };
      }

      if (product.stock <= 4) {
        return {
          text: "Stock bajo",
          class: "status-low",
        };
      }

      return {
        text: "Normal",
        class: "status-normal",
      };
    }

    const days = getDaysToExpiry(product);

    if (days === null) {
      return {
        text: "Sin fecha",
        class: "status-normal",
      };
    }

    if (days <= 0) {
      return {
        text: "Vencido",
        class: "status-critical",
      };
    }

    if (days <= 5) {
      return {
        text: `Vence en ${days} día${days === 1 ? "" : "s"}`,
        class: "status-warning",
      };
    }

    return {
      text: "Vigente",
      class: "status-normal",
    };
  };

  const formatDate = (date) => {
    if (!date) return "Sin fecha";

    const parsedDate = new Date(
      String(date).slice(0, 10) + "T00:00:00"
    );

    if (Number.isNaN(parsedDate.getTime())) {
      return "Fecha inválida";
    }

    return parsedDate.toLocaleDateString("es-BO");
  };

  const getIcon = () => {
    if (variant === "low" || variant === "warning") {
      return AlertTriangle;
    }

    if (variant === "empty") {
      return Package;
    }

    if (variant === "expired") {
      return CalendarX;
    }

    if (type === "expiry") {
      return CalendarClock;
    }

    return CheckCircle2;
  };

  const Icon = getIcon();

  return (
    <section className={`stock-section stock-section-${variant}`}>
      <div className="stock-section-header">
        <div className="stock-section-title">
          <div className="stock-section-icon">
            <Icon size={21} />
          </div>

          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>

        <span className="stock-section-count">
          {products.length} registros
        </span>
      </div>

      {products.length === 0 ? (
        <div className="stock-empty-category">
          <Package size={34} />
          <h4>No hay registros</h4>
          <p>
            No existen productos en esta categoría actualmente.
          </p>
        </div>
      ) : (
        <div className="stock-table-wrapper">
          <div className="table-responsive">
            <table className="data-table stock-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Proveedor</th>
                  <th>Stock</th>
                  <th>Vencimiento</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product, index) => {
                  const status = getStatus(product);

                  const uniqueKey = `${
                    product.id
                  }-${product.expiry || "sin-fecha"}-${index}`;

                  return (
                    <tr key={uniqueKey}>
                      <td className="stock-product-name">
                        {product.nombre}
                      </td>

                      <td>
                        {product.supplier || "—"}
                      </td>

                      <td
                        className={
                          product.stock <= 0
                            ? "status-critical"
                            : product.stock <= 4
                            ? "stock-low"
                            : ""
                        }
                      >
                        {product.stock}
                      </td>

                      <td>
                        {formatDate(product.expiry)}
                      </td>

                      <td>
                        <span
                          className={`stock-status ${status.class}`}
                        >
                          {status.text}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};

export default StockTable;
