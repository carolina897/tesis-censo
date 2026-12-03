import React, { useEffect, useState } from "react";
import api from "../services/api";
import "./VerEstudiantesPage.css";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const VerEstudiantesPage = () => {
  const navigate = useNavigate();
  const [unidades, setUnidades] = useState([]);
  const [unidadSeleccionada, setUnidadSeleccionada] = useState("");
  const [cursos, setCursos] = useState([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");
  const [cedula, setCedula] = useState("");
  const [estudiantes, setEstudiantes] = useState([]);
  const [modulos, setModulos] = useState({});
  const [estudianteSeleccionado, setEstudianteSeleccionado] = useState(null);
  const [moduloActual, setModuloActual] = useState("");
  const [error, setError] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarModalDatos, setMostrarModalDatos] = useState(false);
  const [cargandoModulos, setCargandoModulos] = useState(false);

  const token = JSON.parse(localStorage.getItem("session"))?.token;
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    api.get("/unidades", config)
      .then((res) => setUnidades(res.data))
      .catch(() => setError("Error al cargar unidades."));
  }, []);

  useEffect(() => {
    if (unidadSeleccionada) {
      api.get(`/estudiantes/filtro?unidad_id=${unidadSeleccionada}`, config)
        .then((res) => {
          const cursosUnicos = [...new Set(res.data.map((e) => e.grado_paralelo))];
          setCursos(cursosUnicos);
        })
        .catch(() => setError("Error al cargar cursos."));
    }
  }, [unidadSeleccionada]);

  useEffect(() => {
    if (unidadSeleccionada && cursoSeleccionado) {
      buscarEstudiantes();
    }
  }, [unidadSeleccionada, cursoSeleccionado]);

  const buscarEstudiantes = () => {
    if (!unidadSeleccionada || !cursoSeleccionado) return;
    setError("");
    api.get(`/estudiantes/filtro?unidad_id=${unidadSeleccionada}`, config)
      .then((res) => {
        const filtrados = res.data.filter(
          (e) => e.grado_paralelo === cursoSeleccionado && (cedula === "" || e.cedula === cedula)
        );
        setEstudiantes(filtrados);
        setEstudianteSeleccionado(null);
        setModulos({});
        setMostrarModal(false);
      })
      .catch(() => setError("Error al buscar estudiantes."));
  };

  const verModulos = async (cedula) => {
    setCargandoModulos(true);
    setError("");
    
    try {
      const endpoints = [
        api.get(`/alimentacion_nutricion/cedula/${cedula}`, config),
        api.get(`/vacunaciones/cedula/${cedula}`, config),
        api.get(`/registro_campania/cedula/${cedula}`, config),
        api.get(`/tamizaje_visual/cedula/${cedula}`, config),
        api.get(`/salud_oral/cedula/${cedula}`, config),
        api.get(`/salud_mental/cedula/${cedula}`, config),
        api.get(`/higiene_saneamiento/cedula/${cedula}`, config),
      ];

      const responses = await Promise.allSettled(endpoints);
      
      const [
        alimentacion, 
        vacunacion, 
        campanias, 
        tamizaje, 
        saludOral, 
        saludMental, 
        higiene
      ] = responses.map(response => 
        response.status === 'fulfilled' ? response.value : { data: null }
      );

      // Verificar si todos los módulos están vacíos
      const modulosVacios = [
        alimentacion.data,
        vacunacion.data,
        campanias.data,
        tamizaje.data,
        saludOral.data,
        saludMental.data,
        higiene.data
      ].every(modulo => !modulo || (Array.isArray(modulo) && modulo.length === 0));

      if (modulosVacios) {
        setError("No se encontraron datos en los módulos para este estudiante.");
        setCargandoModulos(false);
        return;
      }

      setModulos({
        alimentacion: alimentacion.data,
        vacunacion: vacunacion.data,
        campanias: campanias.data,
        tamizaje: tamizaje.data,
        saludOral: saludOral.data,
        saludMental: saludMental.data,
        higiene: higiene.data,
      });

      const est = estudiantes.find((e) => e.cedula === cedula);
      setEstudianteSeleccionado(est);
      setModuloActual("");
      setMostrarModal(true);
    } catch (error) {
      console.error("Error al cargar módulos:", error);
      setError("Error al cargar módulos. Verifique su conexión e intente nuevamente.");
      toast.error("Error al cargar los módulos");
    } finally {
      setCargandoModulos(false);
    }
  };

  const renderRespuesta = (v) => {
    if (moduloActual === "saludMental") {
      if (v === true || v === "Sí") return <span className="valor-si-mental">Sí</span>;
      if (v === false || v === "No") return <span className="valor-no-mental">No</span>;
    } else {
      if (v === true || v === "Sí") return <span className="valor-si">Sí</span>;
      if (v === false || v === "No") return <span className="valor-no">No</span>;
    }
    if (v === null || v === undefined || v === "") return "—";
    return v;
  };

  const preguntasHigiene = {
    participa_riesgos_vectores: {
      label: "¿Has participado de alguna actividad que promueva la eliminación de riesgos ante la presencia de vectores?",
      vecesKey: "numero_vectores",
    },
    participa_espacios_saludables: {
      label: "¿Has participado de alguna actividad que promueva la generación de espacios saludables como huertos escolares, senderos para caminar, etc.?",
      vecesKey: "numero_espacios_saludables",
    },
    participa_lavado_manos: {
      label: "¿Has participado en actividades que fomenten un correcto lavado de manos?",
      vecesKey: "numero_lavado_manos",
    },
    participa_agua_segura: {
      label: "¿Has participado en talleres capacitaciones sobre la importancia del consumo de agua segura?",
      vezesKey: "numero_agua_segura",
    },
  };

  const renderLista = (item) => {
    if (!item) return <p className="sin-datos">No hay datos disponibles</p>;
    
    const entries = Object.entries(item).filter(
      ([k]) => !["id", "encuesta_id", "campania_id", "created_at", "nombres", "apellidos"].includes(k)
    );

    const secciones = {
      superior: [],
      inferior: [],
      aplicaciones: [],
      observaciones: [],
    };

    entries.forEach(([k, v], index) => {
      const label = k.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

      if (moduloActual === "saludMental") {
        if (k === "alcohol_pasado") secciones.superior.push(<h4 key="consumo">🍷🚬💊 Consumo de sustancias</h4>);
        if (k === "ansiedad_pasada") secciones.inferior.push(<h4 key="emocional">😔🧠 Estado emocional</h4>);
        if (["ansiedad_actual", "depresion_pasada", "depresion_actual", "intento_suicidio_pasado", "intento_suicidio_actual"].includes(k)) {
          secciones.inferior.push(<p key={k}><strong>{label}:</strong> {renderRespuesta(v)}</p>);
          return;
        }
        if (index === 0) secciones.superior.push(<h4 key="violencia">🧍‍♀️📛 Antecedentes de violencia</h4>);
        secciones.superior.push(<p key={k}><strong>{label}:</strong> {renderRespuesta(v)}</p>);
        return;
      }

      if (moduloActual === "higiene") {
        if (preguntasHigiene[k]) {
          const veces = item[preguntasHigiene[k].vecesKey] ?? "—";
          secciones.superior.push(
            <p key={k}><strong>{preguntasHigiene[k].label}</strong>: {renderRespuesta(v)}<br /><span className="veces-info">({veces} veces)</span></p>
          );
          return;
        }
        if (k.startsWith("numero_")) return;
      }

      if (moduloActual === "saludOral") {
        if (k === "total_piezas") {
          secciones.observaciones.push(
            <p key={k} className="total-piezas">
              <strong>🧮 Total de piezas evaluadas:</strong> {v ?? "—"}
            </p>
          );
          return;
        }

        if (k.includes("superior")) {
          secciones.superior.push(
            <p key={k}><strong>{label}:</strong> {renderRespuesta(v)}</p>
          );
        } else if (k.includes("inferior")) {
          secciones.inferior.push(
            <p key={k}><strong>{label}:</strong> {renderRespuesta(v)}</p>
          );
        } else if (
          ["placa_bacteriana", "aplicacion_fluor", "aplicacion_sellantes", "fecha_placa", "fecha_fluor", "fecha_sellantes"].includes(k)
        ) {
          secciones.aplicaciones.push(
            <p key={k}><strong>{label}:</strong> {renderRespuesta(v)}</p>
          );
        } else if (k === "observaciones") {
          secciones.observaciones.push(
            <p key={k}><strong>{label}:</strong> {renderRespuesta(v)}</p>
          );
        }
        return;
      }

      secciones.superior.push(<p key={k}><strong>{label}:</strong> {renderRespuesta(v)}</p>);
    });

    return (
      <div>
        {secciones.superior.length > 0 && <>{moduloActual === "saludOral" && <h4>🦷 Maxilar superior</h4>}{secciones.superior}</>}
        {secciones.inferior.length > 0 && <>{moduloActual === "saludOral" && <h4>🦷 Maxilar inferior</h4>}{secciones.inferior}</>}
        {secciones.aplicaciones.length > 0 && <><h4>💠 Aplicaciones</h4>{secciones.aplicaciones}</>}
        {secciones.observaciones.length > 0 && <><h4>📝 Observaciones</h4>{secciones.observaciones}</>}
      </div>
    );
  };

  const CardModulo = () => {
    const [editandoId, setEditandoId] = useState(null);
    const [nuevaFecha, setNuevaFecha] = useState("");
    const data = modulos[moduloActual];

    const actualizarFecha = async (id) => {
      try {
        await api.put(`/vacunaciones/${id}`, { fecha_vacunacion: nuevaFecha }, config);
        toast.success("Fecha actualizada correctamente");
        verModulos(estudianteSeleccionado.cedula);
        setEditandoId(null);
      } catch (error) {
        toast.error("Error al actualizar la fecha");
      }
    };

    if (!moduloActual) {
      return (
        <div className="modulo-card">
          <div className="sin-datos">Seleccione un módulo para ver la información</div>
        </div>
      );
    }

    if (!data || (Array.isArray(data) && data.length === 0)) {
      return (
        <div className="modulo-card">
          <p className="sin-datos">No hay registros disponibles para este módulo.</p>
        </div>
      );
    }

    return (
      <div className="modulo-card">
        {Array.isArray(data)
          ? data.map((item, idx) => (
              <div key={idx}>
                {renderLista(item)}
                {moduloActual === "vacunacion" && (
                  <div style={{ marginBottom: "10px" }}>
                    {editandoId === item.id ? (
                      <>
                        <input
                          type="date"
                          value={nuevaFecha}
                          onChange={(e) => setNuevaFecha(e.target.value)}
                          className="input-fecha-edicion"
                        />
                        <button onClick={() => actualizarFecha(item.id)} className="btn-guardar-fecha">Guardar</button>
                        <button onClick={() => setEditandoId(null)} className="btn-editar-fecha">Cancelar</button>
                      </>
                    ) : (
                      <button onClick={() => { setEditandoId(item.id); setNuevaFecha(item.fecha_vacunacion?.split("T")[0] || ""); }} className="btn-editar-fecha">
                        Editar fecha
                      </button>
                    )}
                  </div>
                )}
                <hr />
              </div>
            ))
          : renderLista(data)}
      </div>
    );
  };

  return (
    <div className="ver-estudiantes-container">
      <header className="ver-estudiantes-header">
        <img src={logo} alt="Logo MSP" />
        <h2>Ver estudiantes</h2>
        <div style={{ flex: 1 }}></div>
        <button onClick={() => navigate("/dashboard")} className="btn-volver">
          ← Volver al menú principal
        </button>
      </header>

      <div className="barra-busqueda">
        <select value={unidadSeleccionada} onChange={(e) => setUnidadSeleccionada(e.target.value)}>
          <option value="">-- Unidad Educativa --</option>
          {unidades.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
        </select>
        <select value={cursoSeleccionado} onChange={(e) => setCursoSeleccionado(e.target.value)}>
          <option value="">-- Curso --</option>
          {cursos.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="text" placeholder="Cédula (opcional)" value={cedula} onChange={(e) => setCedula(e.target.value)} />
        <button onClick={buscarEstudiantes}>Buscar por cédula</button>
      </div>

      {error && <p className="mensaje-error">{error}</p>}

      <div className="lista-estudiantes">
        {estudiantes.map((e, idx) => (
          <div className="estudiante-card" key={idx}>
            <div className="estudiante-info">
              <p><strong>{e.nombres} {e.apellidos}</strong></p>
              <p>Cédula: {e.cedula} | Curso: {e.grado_paralelo}</p>
            </div>
            <div className="estudiante-botones">
              <button className="btn-datos" onClick={() => { setEstudianteSeleccionado(e); setMostrarModalDatos(true); }}>📄 Ver datos completos</button>
              <button 
                className="btn-modulos" 
                onClick={() => verModulos(e.cedula)}
                disabled={cargandoModulos}
              >
                {cargandoModulos ? "⏳ Cargando..." : "🔍 Ver módulos"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {mostrarModal && estudianteSeleccionado && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Módulos de: {estudianteSeleccionado.nombres} {estudianteSeleccionado.apellidos}</h3>
              <span className="modal-close" onClick={() => setMostrarModal(false)}>✖</span>
            </div>
            <div className="modulo-selector">
              <button onClick={() => setModuloActual("alimentacion")}>🍎 Alimentación</button>
              <button onClick={() => setModuloActual("vacunacion")}>💉 Vacunación</button>
              <button onClick={() => setModuloActual("campanias")}>📢 Campañas</button>
              <button onClick={() => setModuloActual("tamizaje")}>👁️ Tamizaje</button>
              <button onClick={() => setModuloActual("saludOral")}>🦷 Salud Oral</button>
              <button onClick={() => setModuloActual("saludMental")}>🧠 Salud Mental</button>
              <button onClick={() => setModuloActual("higiene")}>🚿 Higiene</button>
            </div>
            <CardModulo />
          </div>
        </div>
      )}

      {mostrarModalDatos && estudianteSeleccionado && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Datos del estudiante</h3>
              <span className="modal-close" onClick={() => setMostrarModalDatos(false)}>✖</span>
            </div>
            <MostrarDatosCompletos cedula={estudianteSeleccionado.cedula} />
          </div>
        </div>
      )}
      
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
};

const MostrarDatosCompletos = ({ cedula }) => {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = JSON.parse(localStorage.getItem("session"))?.token;
    const config = { headers: { Authorization: `Bearer ${token}` } };
    api.get(`/estudiantes/${cedula}`, config)
      .then((res) => setDatos(res.data))
      .catch(() => setError("Error al cargar datos del estudiante."));
  }, [cedula]);

  const iconos = {
    cedula: "🆔",
    nombres: "🙍‍♂️",
    apellidos: "📛",
    fecha_nacimiento: "🎂",
    sexo: "🚻",
    discapacidad: "♿",
    alergias: "🌼",
    representante_nombre: "👨‍👩‍👧",
    representante_telefono: "📞",
    comunidad_residencia: "📍",
    fecha_registro: "📅",
    profesor_nombre: "👩‍🏫",
    profesor_cedula: "🆔",
    tipo_alergia: "❗",
    parentesco_representante: "🤝",
    posee_seguro: "🛡️",
    tipo_seguro: "🏥",
    grado_paralelo: "🏫",
    unidad_nombre: "🏫"
  };

  const orden = [
    "cedula", "nombres", "apellidos", "fecha_nacimiento", "sexo", "discapacidad", "alergias",
    "tipo_alergia", "posee_seguro", "tipo_seguro", "representante_nombre", "representante_telefono",
    "parentesco_representante", "comunidad_residencia", "fecha_registro",
    "profesor_nombre", "profesor_cedula", "grado_paralelo", "unidad_nombre"
  ];

  if (error) return <p className="mensaje-error">{error}</p>;
  if (!datos) return <p>Cargando datos...</p>;
  
  return (
    <div>
      {orden.map((key) => {
        if (datos[key] === undefined) return null;
        const label = key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
        const icono = iconos[key] || "ℹ️";
        return (
          <p key={key}>
            <strong>{icono} {label}:</strong> {datos[key] || "—"}
          </p>
        );
      })}
    </div>
  );
};

export default VerEstudiantesPage;