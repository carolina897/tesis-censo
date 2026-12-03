import React, { useEffect, useState } from "react";
import { API_BASE } from "../../config";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./FiltrosAnalitica.css"; // 🔹 Importamos el CSS

const FiltrosAnalitica = ({ modulo, setModulo, onBuscar }) => {
  const [unidades, setUnidades] = useState([]);
  const [unidadId, setUnidadId] = useState("");
  const [cursos, setCursos] = useState([]);
  const [curso, setCurso] = useState("");
  const [sexo, setSexo] = useState("");
  const [edadDesde, setEdadDesde] = useState("");
  const [edadHasta, setEdadHasta] = useState("");
  const [fechaDesde, setFechaDesde] = useState(null);
  const [fechaHasta, setFechaHasta] = useState(null);
  const [periodo1, setPeriodo1] = useState(null);
  const [periodo2, setPeriodo2] = useState(null);

  const token = JSON.parse(localStorage.getItem("session"))?.token;
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetch(`${API_BASE}/unidades`, config)
      .then((res) => res.json())
      .then(setUnidades)
      .catch(() => setUnidades([]));
  }, []);

  useEffect(() => {
    if (unidadId) {
      fetch(`${API_BASE}/estudiantes/filtro?unidad_id=${unidadId}`, config)
        .then((res) => res.json())
        .then((res) => {
          const cursosUnicos = [...new Set(res.map((e) => e.grado_paralelo))];
          setCursos(cursosUnicos);
        })
        .catch(() => setCursos([]));
    } else {
      setCursos([]);
    }
  }, [unidadId]);

  // 🔹 Filtros generales
  const buildFiltros = () => {
    const filtros = {};
    if (unidadId) filtros.unidad_id = unidadId;
    if (curso) filtros.curso = curso;
    if (sexo) filtros.sexo = sexo;
    if (edadDesde !== "") filtros.edad_desde = edadDesde;
    if (edadHasta !== "") filtros.edad_hasta = edadHasta;
    if (fechaDesde) filtros.fecha_desde = fechaDesde.toISOString().split("T")[0];
    if (fechaHasta) filtros.fecha_hasta = fechaHasta.toISOString().split("T")[0];
    return filtros;
  };

  const handleBuscar = () => {
    onBuscar(buildFiltros());
  };

  const handleComparar = () => {
    const filtros = buildFiltros();
    if (periodo1) filtros.periodo1 = `${periodo1.getFullYear()}-${String(periodo1.getMonth() + 1).padStart(2, "0")}`;
    if (periodo2) filtros.periodo2 = `${periodo2.getFullYear()}-${String(periodo2.getMonth() + 1).padStart(2, "0")}`;
    filtros.modo = "histograma"; // 🔹 importante
    onBuscar(filtros);
  };

  return (
    <>
      {/* 🔹 Filtros principales */}
      <div className="filtros-row">
        <div className="selector-inline">
          <label>Unidad educativa:</label>
          <select value={unidadId} onChange={(e) => setUnidadId(e.target.value)}>
            <option value="">Todas</option>
            {unidades.map((u) => (
              <option key={u.id} value={u.id}>{u.nombre}</option>
            ))}
          </select>
        </div>

        <div className="selector-inline">
          <label>Curso:</label>
          <select value={curso} onChange={(e) => setCurso(e.target.value)}>
            <option value="">Todos</option>
            {cursos.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="selector-inline">
          <label>Sexo:</label>
          <select value={sexo} onChange={(e) => setSexo(e.target.value)}>
            <option value="">Todos</option>
            <option value="HOMBRE">Hombre</option>
            <option value="MUJER">Mujer</option>
          </select>
        </div>

        <div className="selector-inline">
          <label>Edad desde:</label>
          <input type="number" min="0" value={edadDesde} onChange={(e) => setEdadDesde(e.target.value)} />
        </div>

        <div className="selector-inline">
          <label>Edad hasta:</label>
          <input type="number" min="0" value={edadHasta} onChange={(e) => setEdadHasta(e.target.value)} />
        </div>

        <div className="selector-inline">
          <label>Fecha desde:</label>
          <DatePicker
            selected={fechaDesde}
            onChange={(date) => setFechaDesde(date)}
            placeholderText="dd/MM/yyyy"
            dateFormat="dd/MM/yyyy"
            className="custom-datepicker"
            isClearable
          />
        </div>

        <div className="selector-inline">
          <label>Fecha hasta:</label>
          <DatePicker
            selected={fechaHasta}
            onChange={(date) => setFechaHasta(date)}
            placeholderText="dd/MM/yyyy"
            dateFormat="dd/MM/yyyy"
            className="custom-datepicker"
            isClearable
          />
        </div>
      </div>

      {/* 🔹 Bloque para comparación → SOLO Nutrición o Salud Oral */}
      {(modulo === "nutricion" || modulo === "salud-oral") && (
        <div className="filtros-row comparar-periodos">
          <div className="selector-inline">
            <label>Período 1:</label>
            <DatePicker
              selected={periodo1}
              onChange={(date) => setPeriodo1(date)}
              dateFormat="MMMM yyyy"
              showMonthYearPicker
              className="custom-datepicker"
            />
          </div>

          <div className="selector-inline">
            <label>Período 2:</label>
            <DatePicker
              selected={periodo2}
              onChange={(date) => setPeriodo2(date)}
              dateFormat="MMMM yyyy"
              showMonthYearPicker
              className="custom-datepicker"
            />
          </div>

          <button className="btn-histograma" onClick={handleComparar}>
            Ver histograma comparativo
          </button>
        </div>
      )}

      {/* 🔹 Selección de módulo */}
      <div className="filtros-row">
        <div className="selector-inline">
          <label>Módulo de salud:</label>
          <select value={modulo} onChange={(e) => setModulo(e.target.value)}>
            <option value="">-- Selecciona --</option>
            <option value="nutricion">Nutrición</option>
            <option value="visual">Tamizaje Visual</option>
            <option value="salud-oral">Salud Oral</option>
            <option value="mental">Salud Mental</option>
            <option value="higiene">Higiene y Saneamiento</option>
            <option value="vacunacion">Vacunación</option>
          </select>
        </div>

        <button className="btn-exportar" onClick={handleBuscar}>Buscar</button>
      </div>
    </>
  );
};

export default FiltrosAnalitica;
