import React, { useEffect, useState } from "react";
import api from "../services/api"; // ✅ API central
import "./CampaniasVacunacionPage.css";
import { toast } from "react-toastify";
import logo from "../assets/logo.png";

const CampaniasVacunacionPage = () => {
  const [campanias, setCampanias] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    nombre: "",
    vacuna: "",
    edad_desde_anios: "",
    edad_hasta_anios: "",
    fecha_inicio: "",
    fecha_fin: ""
  });

  const obtenerCampanias = async () => {
    try {
      const session = JSON.parse(localStorage.getItem("session"));
      const response = await api.get("/campanias_vacunacion", {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      setCampanias(response.data);
    } catch (error) {
      toast.error("Error al obtener campañas");
    }
  };

  useEffect(() => {
    obtenerCampanias();
  }, []);

  const abrirModal = (campania = null) => {
    setFormData(campania ? { ...campania } : {
      id: null,
      nombre: "",
      vacuna: "",
      edad_desde_anios: "",
      edad_hasta_anios: "",
      fecha_inicio: "",
      fecha_fin: ""
    });
    setModalVisible(true);
  };

  const cerrarModal = () => {
    setModalVisible(false);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const guardarCampania = async () => {
    try {
      const session = JSON.parse(localStorage.getItem("session"));
      if (!formData.nombre || !formData.vacuna) {
        toast.warning("Complete todos los campos");
        return;
      }

      const config = { headers: { Authorization: `Bearer ${session.token}` } };

      if (formData.id) {
        await api.put(`/campanias_vacunacion/${formData.id}`, formData, config);
        toast.success("Campaña actualizada");
      } else {
        await api.post("/campanias_vacunacion", formData, config);
        toast.success("Campaña registrada");
      }

      obtenerCampanias();
      cerrarModal();
    } catch (error) {
      toast.error("Error al guardar campaña");
    }
  };

  const campaniasFiltradas = campanias.filter((c) =>
    c.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="campanias-container">
      <div className="campanias-header">
        <div className="header-left">
          <img src={logo} alt="Logo" />
          <div>
            <h2>Campañas de vacunación</h2>
            <p>Gestión de campañas disponibles en el sistema</p>
          </div>
        </div>
        <button className="volver-btn" onClick={() => window.history.back()}>
          Volver al menú
        </button>
      </div>

      <div className="busqueda-barra">
        <input
          type="text"
          placeholder="Buscar campaña por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button className="registrar-btn" onClick={() => abrirModal()}>
          Registrar campaña
        </button>
      </div>

      <div className="tabla-campanias-contenedor">
        <table className="campanias-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Vacuna</th>
              <th>Edad desde</th>
              <th>Edad hasta</th>
              <th>Desde</th>
              <th>Hasta</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {campaniasFiltradas.map((c) => (
              <tr key={c.id}>
                <td>{c.nombre}</td>
                <td>{c.vacuna}</td>
                <td>{c.edad_desde_anios}</td>
                <td>{c.edad_hasta_anios}</td>
                <td>{c.fecha_inicio?.substring(0, 10)}</td>
                <td>{c.fecha_fin?.substring(0, 10)}</td>
                <td>
                  <button className="editar-btn" onClick={() => abrirModal(c)}>Editar</button>
                </td>
              </tr>
            ))}
            {campaniasFiltradas.length === 0 && (
              <tr>
                <td colSpan="7">No hay campañas registradas</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalVisible && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{formData.id ? "Editar campaña" : "Registrar campaña"}</h3>
              <span className="modal-close" onClick={cerrarModal}>&times;</span>
            </div>

            <div className="form-grid">
              <input
                type="text"
                name="nombre"
                placeholder="Nombre de la campaña"
                value={formData.nombre}
                onChange={handleInputChange}
              />
              <input
                type="text"
                name="vacuna"
                placeholder="Nombre de la vacuna"
                value={formData.vacuna}
                onChange={handleInputChange}
              />
              <input
                type="number"
                name="edad_desde_anios"
                placeholder="Edad desde (años)"
                value={formData.edad_desde_anios}
                onChange={handleInputChange}
              />
              <input
                type="number"
                name="edad_hasta_anios"
                placeholder="Edad hasta (años)"
                value={formData.edad_hasta_anios}
                onChange={handleInputChange}
              />

              <div className="fecha-wrapper">
                <label className="fecha-label">📅 Fecha de inicio de la campaña</label>
                <input
                  type="date"
                  name="fecha_inicio"
                  value={formData.fecha_inicio?.substring(0, 10)}
                  onChange={handleInputChange}
                />
              </div>

              <div className="fecha-wrapper">
                <label className="fecha-label">📅 Fecha de finalización de la campaña</label>
                <input
                  type="date"
                  name="fecha_fin"
                  value={formData.fecha_fin?.substring(0, 10)}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="editar-acciones">
              <button className="editar-btn" onClick={guardarCampania}>Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaniasVacunacionPage;
