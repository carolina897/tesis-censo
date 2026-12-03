import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FiltrosAnalitica from "./FiltrosAnalitica";
import AnaliticaNutricion from "./AnaliticaNutricion";
import AnaliticaVisual from "./AnaliticaVisual";
import AnaliticaVacunacion from "./AnaliticaVacunacion";
import AnaliticaSaludOral from "./AnaliticaSaludOral";
import AnaliticaSaludMental from "./AnaliticaSaludMental";
import AnaliticaHigiene from "./AnaliticaHigiene"; // ✅ NUEVO
import logo from "../../assets/logo.png";
import "./AnaliticaPage.css";

const AnaliticaPage = () => {
  const [modulo, setModulo] = useState("");
  const [filtros, setFiltros] = useState({});
  const [mostrarResultados, setMostrarResultados] = useState(false);
  const token = JSON.parse(localStorage.getItem("session"))?.token;
  const navigate = useNavigate();

  return (
    <div className="analitica-container">
      <div className="analitica-header">
        <img src={logo} alt="Logo MSP" className="logo" />
        <h1>Analítica de datos de estudiantes</h1>
        <button className="btn-volver" onClick={() => navigate("/dashboard")}>
          ← Volver al menú
        </button>
      </div>

      <FiltrosAnalitica
        modulo={modulo}
        setModulo={(nuevoModulo) => {
          setModulo(nuevoModulo);
          setMostrarResultados(false);
        }}
        onBuscar={(filtrosSeleccionados) => {
          setFiltros(filtrosSeleccionados);
          setMostrarResultados(true);
        }}
      />

      {mostrarResultados && modulo === "nutricion" && (
        <AnaliticaNutricion filtros={filtros} token={token} />
      )}

      {mostrarResultados && modulo === "visual" && (
        <AnaliticaVisual filtros={filtros} token={token} />
      )}

      {mostrarResultados && modulo === "vacunacion" && (
        <AnaliticaVacunacion filtros={filtros} token={token} />
      )}

      {mostrarResultados && modulo === "salud-oral" && (
        <AnaliticaSaludOral filtros={filtros} token={token} />
      )}

      {mostrarResultados && modulo === "mental" && (
        <AnaliticaSaludMental filtros={filtros} token={token} />
      )}

      {mostrarResultados && modulo === "higiene" && (
        <AnaliticaHigiene filtros={filtros} token={token} />
      )}
    </div>
  );
};

export default AnaliticaPage;
