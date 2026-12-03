import React, { useState, useEffect } from "react";
import api from "../services/api";
import "./RegistrarUsuario.css";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const RegistrarUsuarioPage = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formulario, setFormulario] = useState({
    cedula: "",
    apellidos: "",
    nombres: "",
    carrera: "",
    fecha_nacimiento: "",
    genero: "",
    password: "",
    rol_id: "",
    area_trabajo: "",
  });

  const navigate = useNavigate();
  const token = JSON.parse(localStorage.getItem("session"))?.token;

  useEffect(() => {
    cargarRoles();
  }, []);

  const cargarRoles = async () => {
    try {
      const res = await api.get("/roles", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRoles(res.data);
    } catch (err) {
      toast.error("❌ Error al cargar roles");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let nuevoValor = value;

    if (
      name === "nombres" ||
      name === "apellidos" ||
      name === "carrera" ||
      name === "area_trabajo"
    ) {
      nuevoValor = value.toUpperCase();
    }

    setFormulario({ ...formulario, [name]: nuevoValor });
  };

  const guardarUsuario = async () => {
    setLoading(true);
    try {
      await api.post("/usuarios", formulario, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("✅ Usuario registrado correctamente");

      setFormulario({
        cedula: "",
        apellidos: "",
        nombres: "",
        carrera: "",
        fecha_nacimiento: "",
        genero: "",
        password: "",
        rol_id: "",
        area_trabajo: "",
      });
    } catch (err) {
      toast.error("❌ Error al registrar usuario");
    }
    setLoading(false);
  };

  return (
    <div className="registro-usuario-container">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <div className="registro-header">
        <img src={logo} alt="Logo" />
        <h2>CREACIÓN DE NUEVO USUARIO</h2>
        <p>Los campos con * son obligatorios.</p>
      </div>

      <div className="registro-card">
        <h3>PERFIL</h3>
        <div className="registro-form">
          <div className="form-row">
            <div className="form-group">
              <label>CÉDULA *</label>
              <input
                name="cedula"
                value={formulario.cedula}
                onChange={handleChange}
                placeholder="P.ej., 0600000000"
              />
            </div>
            <div className="form-group">
              <label>APELLIDOS *</label>
              <input
                name="apellidos"
                value={formulario.apellidos}
                onChange={handleChange}
                placeholder="Apellidos Completos"
              />
            </div>
            <div className="form-group">
              <label>NOMBRES *</label>
              <input
                name="nombres"
                value={formulario.nombres}
                onChange={handleChange}
                placeholder="Nombres Completos"
              />
            </div>
            <div className="form-group">
              <label>CARRERA *</label>
              <input
                name="carrera"
                value={formulario.carrera}
                onChange={handleChange}
                placeholder="P.ej., Medicina General"
              />
            </div>
            <div className="form-group">
              <label>FECHA DE NACIMIENTO *</label>
              <input
                type="date"
                name="fecha_nacimiento"
                value={formulario.fecha_nacimiento}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>GÉNERO *</label>
              <select name="genero" value={formulario.genero} onChange={handleChange}>
                <option value="">— Seleccione —</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
              </select>
            </div>
            <div className="form-group">
              <label>CONTRASEÑA *</label>
              <input
                type="password"
                name="password"
                value={formulario.password}
                onChange={handleChange}
                placeholder="Contraseña segura"
              />
            </div>
            <div className="form-group">
              <label>ROL *</label>
              <select name="rol_id" value={formulario.rol_id} onChange={handleChange}>
                <option value="">— Seleccione —</option>
                {roles.map((rol) => (
                  <option key={rol.id} value={rol.id}>
                    {rol.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>ÁREA DE TRABAJO</label>
              <input
                name="area_trabajo"
                value={formulario.area_trabajo}
                onChange={handleChange}
                placeholder="Ej. Consulta Externa"
              />
            </div>
          </div>

          <div className="boton-guardar">
            <button onClick={guardarUsuario} disabled={loading}>
              {loading ? "Guardando..." : "ACEPTAR"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrarUsuarioPage;
