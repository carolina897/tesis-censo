import React, { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import "react-toastify/dist/ReactToastify.css";
import "./CargarEstudiantesPage.css";
import api from "../services/api"; // 👈 usamos el axios con API_BASE

const CargarEstudiantesPage = () => {
  const [archivos, setArchivos] = useState([]);
  const [cantidadCargada, setCantidadCargada] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setArchivos([...e.target.files]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (archivos.length === 0) {
      toast.warning("Por favor seleccione al menos un archivo Excel");
      return;
    }

    const formData = new FormData();
    archivos.forEach((archivo) => {
      formData.append("archivos", archivo);
    });

    try {
      const session = JSON.parse(localStorage.getItem("session"));
      const token = session.token;

      const response = await api.post(
        "/estudiantes_precargados/cargar-masivo",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(response.data.mensaje);
      setCantidadCargada(response.data.cantidad);
      setArchivos([]);
    } catch (error) {
      console.error("❌ Error al cargar estudiantes:", error);
      toast.error("Error al cargar los archivos. Verifique el formato.");
    }
  };

  const confirmarEliminacion = () => setMostrarModal(true);
  const cancelarEliminacion = () => setMostrarModal(false);

  const handleEliminarTodo = async () => {
    try {
      setEliminando(true);
      const session = JSON.parse(localStorage.getItem("session"));
      const token = session.token;

      await api.delete("/estudiantes_precargados/eliminar-todos", {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Estudiantes precargados eliminados correctamente");
      setMostrarModal(false);
      setCantidadCargada(null);
    } catch (error) {
      console.error("❌ Error al eliminar estudiantes precargados:", error);
      toast.error("Error al eliminar los estudiantes precargados");
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="cargar-container">
      <div className="cargar-header">
        <div className="header-left">
          <img src={logo} alt="Logo MSP" className="header-logo" />
          <h1 className="header-title">Carga masiva de estudiantes</h1>
        </div>
        <button className="volver-btn" onClick={() => navigate("/dashboard")}>
          ← Volver al menú principal
        </button>
      </div>

      <div className="cargar-main">
        <form onSubmit={handleSubmit} className="cargar-form">
          <label className="form-label">
            Seleccione uno o varios archivos excel (.xlsx):
            <input
              type="file"
              multiple
              accept=".xlsx"
              onChange={handleFileChange}
              className="form-input"
            />
          </label>

          <button type="submit" className="btn-cargar">
            Carga masiva de estudiantes
          </button>

          {cantidadCargada !== null && (
            <div className="archivos-cargados">
              <h4>✅ Se cargaron {cantidadCargada} estudiantes correctamente.</h4>
            </div>
          )}
        </form>

        <div className="seccion-eliminar">
          <h3>¿Vaciar la información de los estudiantes del historial académico?</h3>
          <p>
            Esta acción eliminará <strong>todos los datos actuales</strong> de
            estudiantes precargados.
          </p>
          <button className="eliminar-btn" onClick={confirmarEliminacion}>
            Eliminar todos los estudiantes precargados
          </button>
        </div>
      </div>

      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>🗑️ Confirmar eliminación</h3>
              <button className="cerrar-btn" onClick={cancelarEliminacion}>
                ×
              </button>
            </div>
            <p>
              ¿Estás seguro de que deseas eliminar <strong>todos</strong> los
              estudiantes precargados?
            </p>
            <div className="modal-footer">
              <button
                className="btn-rojo"
                onClick={handleEliminarTodo}
                disabled={eliminando}
              >
                {eliminando ? "Eliminando..." : "Sí, eliminar"}
              </button>
              <button className="btn-gris" onClick={cancelarEliminacion}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
};

export default CargarEstudiantesPage;
