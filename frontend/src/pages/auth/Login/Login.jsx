import LoginForm from "./LoginForm";
import "./LoginForm.scss"; // solo este archivo contiene todos los estilos del login

const Login = () => {
  return (
    <div className="login">
      <div className="login-particles">
        <div className="particle particle-1"></div>
        <div className="particle particle-2"></div>
        <div className="particle particle-3"></div>
        <div className="particle particle-4"></div>
        <div className="particle particle-5"></div>
      </div>
      <div className="login-card">
        <div className="login-header">
          <h2 className="glitch" data-text="Santa Salut">Santa Salut</h2>
          <p className="typewriter">Tu micro mercado de confianza</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
};

export default Login;