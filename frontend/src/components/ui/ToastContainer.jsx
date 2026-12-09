import React, { createContext, useContext, useState, useCallback } from "react";

// Contexto para manejar toasts
const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info", duration = 3000) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type, duration }]);
    
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast debe ser usado dentro de un ToastProvider");
  }
  return context;
};

// Componente contenedor de toasts
const ToastContainer = ({ toasts, removeToast }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" style={styles.container}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          toast={toast}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
};

// Componente individual de toast
const Toast = ({ toast, onClose }) => {
  const { message, type } = toast;

  const getTypeStyles = () => {
    switch (type) {
      case "success":
        return styles.success;
      case "error":
        return styles.error;
      case "warning":
        return styles.warning;
      default:
        return styles.info;
    }
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return "✅";
      case "error":
        return "❌";
      case "warning":
        return "⚠️";
      default:
        return "ℹ️";
    }
  };

  return (
    <div style={{ ...styles.toast, ...getTypeStyles() }}>
      <span style={styles.icon}>{getIcon()}</span>
      <span style={styles.message}>{message}</span>
      <button onClick={onClose} style={styles.closeBtn}>✕</button>
    </div>
  );
};

// Estilos en línea (también puedes usar SCSS)
const styles = {
  container: {
    position: "fixed",
    top: "20px",
    right: "20px",
    zIndex: 9999,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxWidth: "400px",
  },
  toast: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 16px",
    borderRadius: "8px",
    color: "#fff",
    fontWeight: "500",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
    animation: "slideInRight 0.3s ease",
    minWidth: "280px",
  },
  success: {
    background: "linear-gradient(135deg, #22c55e, #16a34a)",
  },
  error: {
    background: "linear-gradient(135deg, #ef4444, #dc2626)",
  },
  warning: {
    background: "linear-gradient(135deg, #f59e0b, #d97706)",
  },
  info: {
    background: "linear-gradient(135deg, #3b82f6, #2563eb)",
  },
  icon: {
    fontSize: "20px",
  },
  message: {
    flex: 1,
    fontSize: "14px",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "#fff",
    fontSize: "18px",
    cursor: "pointer",
    padding: "0 4px",
    opacity: "0.7",
    ":hover": {
      opacity: "1",
    },
  },
};