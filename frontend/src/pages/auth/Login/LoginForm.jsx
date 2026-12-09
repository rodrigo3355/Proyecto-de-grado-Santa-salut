import { useState } from "react";
import { login } from "../../../services/authService";
import { setToken } from "../../../utils/auth";
import { useAuth } from "../../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./LoginForm.scss";

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login: contextLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Todos los campos son obligatorios");
      return;
    }
    setLoading(true);
    try {
      const response = await login(email, password);
      setToken(response.token);
      contextLogin(response.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="login-form">
      <div className="input-group">
        <label>Correo electrónico</label>
        <div className="input-icon">
          <span className="icon">📧</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="admin@santasalut.com"
          />
        </div>
      </div>
      <div className="input-group">
        <label>Contraseña</label>
        <div className="input-icon">
          <span className="icon">🔒</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />
        </div>
      </div>
      {error && <div className="error shake">{error}</div>}
      <button type="submit" disabled={loading} className="btn-login">
        {loading ? (
          <span className="spinner"></span>
        ) : (
          <span>Ingresar</span>
        )}
      </button>
      <div className="login-footer">
        <span>Sistema de gestión © Santa Salut</span>
      </div>
    </form>
  );
};

export default LoginForm;