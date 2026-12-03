import React from "react";
import { useNavigate } from "react-router-dom";
import "./UsuariosMenuPage.css";
import logo from "../assets/logo.png";

const UsuariosMenuPage = () => {
  const navigate = useNavigate();

  const manejarRegreso = () => {
    navigate("/dashboard");
  };

  return (
    <div className="usuarios-wrapper">
      <header className="usuarios-header">
        <div className="header-left">
          <img src={logo} alt="Logo MSP" className="header-logo" />
          <h1 className="header-title">Gestión de usuarios</h1>
        </div>
        <button className="volver-btn" onClick={manejarRegreso}>
          ← Volver al menú principal
        </button>
      </header>

      <main className="usuarios-main">
        <div className="usuarios-grid">
          <div
            className="usuarios-card"
            onClick={() => navigate("/usuarios/registrar")}
          >
            <span className="card-icon">➕</span>
            <h3>Registrar usuario</h3>
          </div>

          <div
            className="usuarios-card"
            onClick={() => navigate("/usuarios/ver")}
          >
            <span className="card-icon">👁️</span>
            <h3>Ver usuarios</h3>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UsuariosMenuPage;
