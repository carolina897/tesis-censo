import React, { useEffect, useState } from "react"; 
import api from "../services/api";
import "./AvanceEncuestasPage.css";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";

const AvanceEncuestasPage = () => {
  const navigate = useNavigate();
  const [unidades, setUnidades] = useState([]);
  const [unidadSeleccionada, setUnidadSeleccionada] = useState("");
  const [cursos, setCursos] = useState([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");
  const [avance, setAvance] = useState(null);
  const [error, setError] = useState("");

  // Estados para encuestadores
  const [cedulaNombre, setCedulaNombre] = useState("");
  const [anio, setAnio] = useState("");
  const [mes, setMes] = useState("");
  const [resultados, setResultados] = useState([]);
  const [detalle, setDetalle] = useState([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);

  const token = JSON.parse(localStorage.getItem("session"))?.token;
  const config = { headers: { Authorization: `Bearer ${token}` } };

  // Cargar unidades
  useEffect(() => {
    api.get("/unidades", config)
      .then(res => setUnidades(res.data))
      .catch(() => setError("Error al cargar unidades."));
  }, []);

  // Cargar cursos cuando selecciona unidad
  useEffect(() => {
    if (unidadSeleccionada) {
      api.get(`/estudiantes/filtro?unidad_id=${unidadSeleccionada}`, config)
        .then((res) => {
          const cursosUnicos = [...new Set(res.data.map((e) => e.grado_paralelo))];
          setCursos(cursosUnicos);
        });
    }
  }, [unidadSeleccionada]);

  // Consultar avance por unidad/curso
  const consultarAvance = () => {
    if (!unidadSeleccionada) {
      setError("Debe seleccionar una unidad educativa.");
      return;
    }

    let url = `/avance-encuestas?unidad_id=${unidadSeleccionada}`;
    if (cursoSeleccionado) {
      url += `&grado_paralelo=${encodeURIComponent(cursoSeleccionado)}`;
    }

    api.get(url, config)
      .then(res => {
        setAvance(res.data);
        setError("");
      })
      .catch(() => {
        setError("Error al consultar el avance.");
        setAvance(null);
      });
  };

  // Consultar encuestadores
  const consultarEncuestadores = () => {
    let url = `/analitica/encuestadores?`;

    if (cedulaNombre) url += `cedula_nombre=${encodeURIComponent(cedulaNombre)}&`;
    if (anio) url += `anio=${anio}&`;
    if (mes) url += `mes=${mes}&`;

    api.get(url, config)
      .then(res => {
        setResultados(res.data);
        setDetalle([]);
        setUsuarioSeleccionado(null);
      })
      .catch(() => setError("Error al consultar encuestadores."));
  };

  // Ver detalle de un encuestador
  const verDetalle = (usuarioId) => {
    let url = `/analitica/encuestadores/detalle?usuario_id=${usuarioId}`;

    if (anio) url += `&anio=${anio}`;
    if (mes) url += `&mes=${mes}`;

    api.get(url, config)
      .then(res => {
        setDetalle(res.data);
        setUsuarioSeleccionado(usuarioId);
      })
      .catch(() => setError("Error al cargar detalle."));
  };

  // Exportar totales a Excel
  const exportarTotales = () => {
    let url = `/analitica/encuestadores/exportar/totales?`;

    if (cedulaNombre) url += `cedula_nombre=${encodeURIComponent(cedulaNombre)}&`;
    if (anio) url += `anio=${anio}&`;
    if (mes) url += `mes=${mes}&`;

    api.get(url, {
      ...config,
      responseType: "blob"
    })
    .then((res) => {
      const blob = new Blob([res.data], { type: res.headers["content-type"] });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "totales_encuestadores.xlsx";
      link.click();
    })
    .catch(() => setError("Error al exportar totales."));
  };

  // Exportar detalle a Excel
  const exportarDetalle = () => {
    if (!usuarioSeleccionado) {
      setError("Debe seleccionar un encuestador para exportar detalle.");
      return;
    }

    let url = `/analitica/encuestadores/exportar/detalle?usuario_id=${usuarioSeleccionado}`;
    const params = [];

    if (anio) params.push(`anio=${anio}`);
    if (mes) params.push(`mes=${mes}`);

    if (params.length > 0) {
      url += "&" + params.join("&");
    }

    api.get(url, {
      ...config,
      responseType: "blob"
    })
    .then((res) => {
      const blob = new Blob([res.data], { type: res.headers["content-type"] });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "detalle_encuestadores.xlsx";
      link.click();
    })
    .catch(() => setError("Error al exportar detalle."));
  };

  return (
    <div className="avance-container">
      <header className="avance-header">
        <img src={logo} alt="Logo MSP" />
        <h2>Reportes encuestas</h2>
        <button onClick={() => navigate("/dashboard")} className="btn-volver">
          ← Volver al menú
        </button>
      </header>

      {/* --- Bloque Avance por Unidad --- */}
      <div className="filtros-avance">
        <select value={unidadSeleccionada} onChange={(e) => setUnidadSeleccionada(e.target.value)}>
          <option value="">-- Seleccione unidad educativa --</option>
          {unidades.map((u) => (
            <option key={u.id} value={u.id}>{u.nombre}</option>
          ))}
        </select>

        <select value={cursoSeleccionado} onChange={(e) => setCursoSeleccionado(e.target.value)}>
          <option value="">-- Todos los cursos --</option>
          {cursos.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <button onClick={consultarAvance}>Consultar avance</button>
      </div>

      {error && <p className="mensaje-error">{error}</p>}

      {avance && (
        <div className="tabla-avance">
          <table>
            <thead>
              <tr>
                <th>Total estudiantes</th>
                <th>Completas</th>
                <th>No registradas</th>
                <th>% Avance</th>
                <th>Último estudiante encuestado</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{avance.total_estudiantes}</td>
                <td>{avance.completas}</td>
                <td>{avance.no_registradas}</td>
                <td>
                  <span style={{
                    color: avance.porcentaje_avance === 100 ? "green" :
                          avance.porcentaje_avance >= 70 ? "orange" : "red",
                    fontWeight: "bold",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px"
                  }}>
                    {avance.porcentaje_avance >= 70 ? "✅" : "🟠"} {avance.porcentaje_avance}%
                  </span>
                </td>
                <td>
  {avance.ultima_encuesta ? (
    <>
      <strong>{avance.ultima_encuesta.nombres}</strong><br />
      {avance.ultima_encuesta.cedula}<br />
      {new Date(avance.ultima_encuesta.fecha).toLocaleString("es-EC", {
        timeZone: "UTC",  // ← CAMBIAR ESTO
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })}
    </>
  ) : "—"}
</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* --- Bloque Encuestadores --- */}
      <div className="encuestadores-section">
        <h3>Encuestas por encuestador</h3>

        <div className="filtros-encuestadores">
          <input
            type="text"
            placeholder="Ingrese Cédula"
            value={cedulaNombre}
            onChange={(e) => setCedulaNombre(e.target.value)}
          />
          <select value={anio} onChange={(e) => setAnio(e.target.value)}>
            <option value="">-- Año --</option>
            {Array.from({ length: 18 }, (_, i) => 2023 + i).map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
          <select value={mes} onChange={(e) => setMes(e.target.value)}>
            <option value="">-- Mes --</option>
            {[...Array(12)].map((_, i) => (
              <option key={i+1} value={i+1}>{i+1}</option>
            ))}
          </select>
          <button onClick={consultarEncuestadores}>Consultar</button>
          <button onClick={exportarTotales}>Exportar totales</button>
          <button onClick={exportarDetalle}>Exportar detalle</button>
        </div>

        {resultados.length > 0 && (
          <div className="tabla-avance">
            <table>
              <thead>
                <tr>
                  <th>Cédula</th>
                  <th>Nombre</th>
                  <th>Total encuestas</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {resultados.map((r) => (
                  <tr key={r.usuario_id}>
                    <td>{r.cedula}</td>
                    <td>{r.nombres} {r.apellidos}</td>
                    <td>{r.total_encuestas}</td>
                    <td>
                      <button onClick={() => verDetalle(r.usuario_id)}>
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {detalle.length > 0 && (
  <div className="tabla-detalle">
    <h4>📋 Detalle de encuestas</h4>
    <table>
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Tipo encuesta</th>
          <th>Cédula estudiante</th>
          <th>Encuestador</th>
        </tr>
      </thead>
      <tbody>
        {detalle.map((d, index) => (
          <tr key={d.id} className={index % 2 === 0 ? "fila-par" : "fila-impar"}>
                        <td>
  {new Date(d.fecha).toLocaleString("es-EC", {
    timeZone: "UTC",  // ← CAMBIAR ESTO
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })}
</td>
            <td>{d.tipo_encuesta}</td>
            <td>{d.cedula_estudiante}</td>
            <td>{d.encuestador}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}

      </div>
    </div>
  );
};

export default AvanceEncuestasPage;
