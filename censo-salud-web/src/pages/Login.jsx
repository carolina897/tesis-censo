import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import api from "../services/api";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Login.css";

const Login = () => {
  const [cedula, setCedula] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.post("/auth/login", {
        cedula,
        password,
      });

      const { token, rol, usuario_id, nombre } = response.data;

      localStorage.setItem(
        "session",
        JSON.stringify({ token, rol, usuario_id, nombre })
      );

      toast.success("✅ Inicio de sesión exitoso");
      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (error) {
      if (error.response) {
        const status = error.response.status;
        const mensaje = error.response.data?.error || "Error al iniciar sesión";

        if (status === 403) {
          toast.error("❌ Usuario inactivo. Contacte al administrador.");
        } else if (status === 401) {
          toast.error("❌ Credenciales incorrectas");
        } else {
          toast.error(`❌ ${mensaje}`);
        }
      } else {
        toast.error("❌ No se pudo conectar con el servidor");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <ToastContainer />

      <div className="login-left">
        <img src="/src/assets/ilustracion.png" alt="Ilustración Censo de Salud" />
        <p className="ilustracion-texto">
          Sistema web<br />
          de gestión del Censo de Salud
        </p>
      </div>

      <div className="login-right">
        <form className="login-form" onSubmit={handleLogin}>
          <img src={logo} alt="MSP Logo" className="login-logo" />
          <h2>¡Bienvenido!</h2>
          <p>Por favor, ingrese sus credenciales para continuar.</p>

          <label>Cédula</label>
          <input
            type="text"
            value={cedula}
            onChange={(e) => setCedula(e.target.value)}
            placeholder="0600000000"
            required
          />

          <label>Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="**********"
            required
          />

          <button type="submit" disabled={isLoading}>
            {isLoading ? "Ingresando..." : "Iniciar Sesión"}
          </button>

          <p className="footer-link">
            ¿No tiene una cuenta?{" "}
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=soporte@example.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#3b82f6", textDecoration: "none" }}
            >
              Contacte al Administrador
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
