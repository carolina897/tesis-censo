import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api"; // ✅ USO CORRECTO
import logo from "../assets/logo.png";
import "./VerUnidadesPage.css";

const VerUnidadesPage = () => {
  const [unidades, setUnidades] = useState([]);
  const [filtro, setFiltro] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);
  const [modoEditar, setModoEditar] = useState(false);
  const [unidadActual, setUnidadActual] = useState({ nombre: "", direccion: "", tipo: "" });
  const [idAEliminar, setIdAEliminar] = useState(null);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const navigate = useNavigate();
  const token = JSON.parse(localStorage.getItem("session"))?.token;

  useEffect(() => {
    cargarUnidades();
  }, []);

  const cargarUnidades = async () => {
    try {
      const res = await api.get("/unidades_precargadas", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUnidades(res.data);
    } catch (err) {
      toast.error("❌ Error al cargar unidades");
    }
  };

  const abrirModalRegistro = () => {
    setModoEditar(false);
    setUnidadActual({ nombre: "", direccion: "", tipo: "" });
    setMostrarModal(true);
  };

  const abrirModalEditar = (unidad) => {
    setModoEditar(true);
    setUnidadActual({ ...unidad });
    setMostrarModal(true);
  };

  const guardarUnidad = async () => {
    if (!unidadActual.nombre || !unidadActual.direccion || !unidadActual.tipo) {
      toast.warning("⚠️ Todos los campos son obligatorios");
      return;
    }

    try {
      if (modoEditar) {
        await api.put(`/unidades_precargadas/${unidadActual.id}`, unidadActual, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success("✅ Unidad actualizada");
      } else {
        await api.post("/unidades_precargadas", unidadActual, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success("✅ Unidad registrada");
      }
      setMostrarModal(false);
      cargarUnidades();
    } catch (err) {
      toast.error("❌ Error al guardar unidad");
    }
  };

  const confirmarEliminacion = async () => {
    try {
      await api.delete(`/unidades_precargadas/${idAEliminar}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("✅ Unidad eliminada");
      cargarUnidades();
      setMostrarConfirmacion(false);
    } catch (err) {
      toast.error("❌ Error al eliminar unidad");
    }
  };

  const unidadesFiltradas = unidades.filter((u) =>
    u.nombre.toLowerCase().includes(filtro.toLowerCase())
  );

  return (
    <div className="unidades-container">
      <header className="unidades-header">
        <div className="header-left">
          <img src={logo} alt="Logo MSP" />
          <div>
            <h2>Unidades educativas</h2>
            <p>Gestione las unidades aquí.</p>
          </div>
        </div>
        <button className="volver-btn" onClick={() => navigate("/dashboard")}>
          ← Volver al menú principal
        </button>
      </header>

      <div className="busqueda-barra">
        <input
          type="text"
          placeholder="🔍 Buscar por nombre"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />
        <button className="registrar-btn" onClick={abrirModalRegistro}>
          Registrar unidad
        </button>
      </div>

      <div className="tabla-unidades-contenedor">
        <table className="unidades-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Dirección</th>
              <th>Tipo</th>
              <th>Editar</th>
              <th>Eliminar</th>
            </tr>
          </thead>
          <tbody>
            {unidadesFiltradas.map((u) => (
              <tr key={u.id}>
                <td>{u.nombre}</td>
                <td>{u.direccion}</td>
                <td>{u.tipo}</td>
                <td>
                  <button className="editar-btn" onClick={() => abrirModalEditar(u)}>
                    Editar
                  </button>
                </td>
                <td>
                  <button
                    className="eliminar-btn"
                    onClick={() => {
                      setIdAEliminar(u.id);
                      setMostrarConfirmacion(true);
                    }}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{modoEditar ? "✏️ Editar unidad" : "🏫 Registrar unidad"}</h3>
              <span className="modal-close" onClick={() => setMostrarModal(false)}>×</span>
            </div>
            <div className="form-grid">
              <input
                placeholder="Nombre"
                value={unidadActual.nombre}
                onChange={(e) => setUnidadActual({ ...unidadActual, nombre: e.target.value })}
              />
              <input
                placeholder="Dirección"
                value={unidadActual.direccion}
                onChange={(e) => setUnidadActual({ ...unidadActual, direccion: e.target.value })}
              />
              <select
                value={unidadActual.tipo}
                onChange={(e) => setUnidadActual({ ...unidadActual, tipo: e.target.value })}
              >
                <option value="">Seleccione tipo</option>
                <option value="Fiscal">Fiscal</option>
                <option value="Particular">Particular</option>
                <option value="Fisco-misional">Fiscomisional</option>
              </select>
            </div>
            <div className="editar-acciones">
              <button className="registrar-btn" onClick={guardarUnidad}>
                💾 Guardar
              </button>
              <button className="volver-btn" onClick={() => setMostrarModal(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarConfirmacion && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>🗑️ Confirmar eliminación</h3>
              <span className="modal-close" onClick={() => setMostrarConfirmacion(false)}>×</span>
            </div>
            <p>¿Estás seguro de que deseas eliminar esta unidad educativa?</p>
            <div className="editar-acciones">
              <button className="eliminar-btn" onClick={confirmarEliminacion}>
                Sí, eliminar
              </button>
              <button className="volver-btn" onClick={() => setMostrarConfirmacion(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerUnidadesPage;
