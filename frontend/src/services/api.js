const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const getToken = () => localStorage.getItem("token");

function mensajesDeError(errorData) {
  const errores = errorData?.error;
  if (!errores || typeof errores !== 'object') return [];
  return Object.entries(errores).flatMap(([campo, valores]) =>
    (Array.isArray(valores) ? valores : [valores]).map(valor =>
      campo === 'Default' ? String(valor) : `${campo}: ${String(valor)}`
    )
  );
}

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers["x-auth"] = token;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const esLogin = endpoint === "/auth/login";

  if (response.status === 401 && !esLogin) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    if (!window.location.pathname.includes("/login")) {
      window.location.assign("/login");
    }
  }

  if (!response.ok) {
    let errorMessage = `Error ${response.status}: ${response.statusText}`;
    try {
      const errorData = await response.json();
      const mensajes = mensajesDeError(errorData);
      if (mensajes.length) errorMessage = mensajes.join(' | ');
    } catch {
      // La respuesta no trae JSON; se conserva el mensaje por estado.
    }

    if (response.status === 401 && !esLogin) {
      errorMessage = "Sesión expirada. Por favor, inicia sesión nuevamente.";
    }

    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
};

export const get = (endpoint) => request(endpoint, { method: "GET" });
export const post = (endpoint, data) => request(endpoint, { method: "POST", body: JSON.stringify(data) });
export const put = (endpoint, data) => request(endpoint, { method: "PUT", body: JSON.stringify(data) });
export const del = (endpoint) => request(endpoint, { method: "DELETE" });
