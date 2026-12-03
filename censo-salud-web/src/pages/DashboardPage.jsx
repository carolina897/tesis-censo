import React from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

import logo from "../assets/logo.png";
import iconUsuarios from "../assets/users-icon.png";
import iconAnalitica from "../assets/analytics-icon.png";
import iconCampanias from "../assets/vacuna-icon.png";
import iconUnidades from "../assets/escuela-icon.png";
import iconExcel from "../assets/excel-icon.png";
import iconAvance from "../assets/avance-icon.png";
import iconGestionUsuarios from "../assets/Gestion.png";


const DashboardPage = () => {
  const navigate = useNavigate();
  const session = JSON.parse(localStorage.getItem("session"));
  const rol = session?.rol;
  const nombre = session?.nombre || "Usuario";

  const manejarCerrarSesion = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-left">
          <img src={logo} alt="Logo MSP" className="header-logo" />
          <div>
            <h1>Sistema de Salud Chambo</h1>
            <p className="dashboard-subtitulo">
              Sistema web de gestión del censo de salud
            </p>
          </div>
        </div>
        <div className="header-right">
          <div className="usuario-actual">
            <div className="usuario-nombre">👤 {nombre}</div>
            <div className="usuario-rol">Rol: {rol}</div>
          </div>
          <button className="cerrar-btn" onClick={manejarCerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="card-grid">
          {/* 1-4 solo admin */}
          {rol === "admin" && (
            <>
              {/* 1. Gestión de usuarios */}
              <div className="card" onClick={() => navigate("/usuarios/menu")}>
                <img src={iconGestionUsuarios} alt="Usuarios" />
                <h3>Gestión de usuarios</h3>
              </div>

              {/* 2. Regiatroa de unidades educativas */}
              <div className="card" onClick={() => navigate("/unidades/ver")}>
                <img src={iconUnidades} alt="Unidades" />
                <h3>Registro de unidades educativas</h3>
              </div>
              {/* 3. Carga masiva de estudiantes */}
              <div className="card" onClick={() => navigate("/estudiantes/cargar")}>
                <img src={iconExcel} alt="Excel" />
                <h3>Carga masiva de estudiantes</h3>
              </div>

              {/* 4. Campañas de vacunación */}
              <div className="card" onClick={() => navigate("/campanias")}>
                <img src={iconCampanias} alt="Campañas" />
                <h3>Campañas de vacunación</h3>
              </div>
            </>
          )}

          {/* 5. Visualización de encuestas realizadas  (admin o rector) */}
          {(rol === "admin" || rol === "rector") && (
            <div className="card" onClick={() => navigate("/estudiantes/ver")}>
              <img src={iconUsuarios} alt="Estudiantes" />
              <h3>Visualización de encuestas realizadas </h3>
            </div>
          )}

          {/* 6-7 solo admin */}
          {rol === "admin" && (
            <>
              {/* 6. Avance de encuestas */}
              <div className="card" onClick={() => navigate("/avance-encuestas")}>
                <img src={iconAvance} alt="Avance" />
                <h3>Reportes encuestas</h3>
              </div>

              {/* 7. Analítica de datos */}
              <div className="card" onClick={() => navigate("/analitica")}>
                <img src={iconAnalitica} alt="Analítica" />
                <h3>Analítica de datos</h3>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
