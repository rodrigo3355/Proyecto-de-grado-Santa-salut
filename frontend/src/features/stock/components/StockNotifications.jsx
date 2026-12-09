
import { useEffect, useState } from "react";

const StockNotifications = ({ products = [] }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!Array.isArray(products)) {
      setNotifications([]);
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const generated = products
      .map((p, index) => {
        const uniqueId = `${p.id}-${p.expiry || "sin-fecha"}-${index}`;

        // Stock agotado
        if (Number(p.stock) <= 0) {
          return {
            id: `stock-${uniqueId}`,
            tipo: "danger",
            msg: `${p.nombre} sin stock`,
            persist: true,
          };
        }

        // Stock bajo
        if (Number(p.stock) <= 4) {
          return {
            id: `low-${uniqueId}`,
            tipo: "warning",
            msg: `${p.nombre} stock bajo (${p.stock})`,
          };
        }

        // Sin fecha de vencimiento
        if (!p.expiry) return null;

        const venc = new Date(
          String(p.expiry).slice(0, 10) + "T00:00:00"
        );

        if (Number.isNaN(venc.getTime())) return null;

        const diff = Math.round(
          (venc.getTime() - today.getTime()) /
            (1000 * 60 * 60 * 24)
        );

        // Producto vencido
        if (diff <= 0) {
          return {
            id: `exp-${uniqueId}`,
            tipo: "danger",
            msg: `${p.nombre} vencido`,
            persist: true,
          };
        }

        // Vence dentro de los próximos 5 días
        if (diff <= 5) {
          return {
            id: `soon-${uniqueId}`,
            tipo: "warning",
            msg: `${p.nombre} vence en ${diff} día${diff === 1 ? "" : "s"}`,
          };
        }

        return null;
      })
      .filter(Boolean);

    setNotifications(generated);

    const timers = generated
      .filter((n) => !n.persist)
      .map((n) =>
        setTimeout(() => {
          setNotifications((prev) =>
            prev.filter((x) => x.id !== n.id)
          );
        }, 4000)
      );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [products]);

  const remove = (id) => {
    setNotifications((prev) =>
      prev.filter((n) => n.id !== id)
    );
  };

  if (notifications.length === 0) return null;

  return (
    <div className="notifications-container">
      {notifications.map((n) => (
        <div key={n.id} className={`notification ${n.tipo}`}>
          <span>{n.msg}</span>

          <button
            type="button"
            onClick={() => remove(n.id)}
            aria-label="Cerrar notificación"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

export default StockNotifications;
