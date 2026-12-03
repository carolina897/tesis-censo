import React, { useEffect, useState } from "react";
import api from "../services/api"; // ✅ Uso correcto
import "./Usuarios.css";
import "./Dashboard.css";
import "./VerUsuariosPage.css";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const VerUsuariosPage = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [usuariosFiltrados, setUsuariosFiltrados] = useState([]);
  const [roles, setRoles] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [formulario, setFormulario] = useState({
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
    cargarUsuarios();
    cargarRoles();
  }, []);

  const cargarUsuarios = async () => {
    try {
      const res = await api.get("/usuarios", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsuarios(res.data);
      setUsuariosFiltrados(res.data);
    } catch (err) {
      toast.error("❌ Error al cargar usuarios");
    }
  };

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

  const obtenerNombreRol = (rol_id) => {
    const rol = roles.find((r) => r.id === rol_id);
    return rol ? rol.nombre : rol_id;
  };

  const cambiarEstadoUsuario = async (cedula, estadoActual) => {
    const nuevoEstado = estadoActual === "Activo" ? "Inactivo" : "Activo";
    try {
      await api.put(
        `/usuarios/estado/${cedula}`,
        { estado: nuevoEstado },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`✅ Usuario ${nuevoEstado.toLowerCase()} correctamente`);
      cargarUsuarios();
    } catch (err) {
      toast.error("❌ Error al cambiar estado");
    }
  };

  const filtrarUsuarios = (texto) => {
    setBusqueda(texto);
    const textoLimpio = texto.toLowerCase();
    const filtrados = usuarios.filter(
      (u) =>
        u.cedula.toLowerCase().includes(textoLimpio) ||
        u.nombres.toLowerCase().includes(textoLimpio) ||
        u.apellidos.toLowerCase().includes(textoLimpio)
    );
    setUsuariosFiltrados(filtrados);
  };

  const abrirModalEditar = (usuario) => {
    setUsuarioEditar(usuario);
    setFormulario({
      apellidos: usuario.apellidos,
      nombres: usuario.nombres,
      carrera: usuario.carrera,
      fecha_nacimiento: usuario.fecha_nacimiento?.split("T")[0] || "",
      genero: usuario.genero,
      password: "",
      rol_id: usuario.rol_id,
      area_trabajo: usuario.area_trabajo || "",
    });
    setMostrarModal(true);
  };

  const handleChange = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const validarFormulario = () => {
    const camposObligatorios = [
      "apellidos",
      "nombres",
      "carrera",
      "fecha_nacimiento",
      "genero",
      "rol_id",
      "area_trabajo",
    ];
    for (let campo of camposObligatorios) {
      if (!formulario[campo] || formulario[campo].trim() === "") {
        toast.warning(`⚠️ El campo "${campo}" es obligatorio`);
        return false;
      }
    }
    return true;
  };

  const guardarCambios = async () => {
    if (!validarFormulario()) return;

    try {
      await api.put(`/usuarios/${usuarioEditar.cedula}`, formulario, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("✅ Usuario actualizado correctamente");
      setMostrarModal(false);
      setUsuarioEditar(null);
      cargarUsuarios();
    } catch (err) {
      toast.error("❌ Error al actualizar usuario");
    }
  };

  return (
    <div className="ver-usuarios-container">
      <ToastContainer position="top-center" autoClose={2500} hideProgressBar={false} />

      <header className="ver-usuarios-header">
        <div className="header-left">
          <img src={logo} alt="Logo MSP" />
          <div>
            <h2>Gestión de usuarios</h2>
            <p>Administre usuarios aquí.</p>
          </div>
        </div>
        <button className="volver-btn" onClick={() => navigate("/usuarios/menu")}>
          ← Volver al menú de usuarios
        </button>
      </header>

      <div className="busqueda-barra">
        <input
          type="text"
          value={busqueda}
          onChange={(e) => filtrarUsuarios(e.target.value)}
          placeholder="🔍 Buscar por cédula o nombre"
        />
        <button className="registrar-btn" onClick={() => navigate("/usuarios/registrar")}>
          Registrar
        </button>
      </div>

      <div className="tabla-usuarios-contenedor">
        <table className="usuarios-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Carrera</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Área</th>
              <th>A/I</th>
              <th>Editar</th>
            </tr>
          </thead>
          <tbody>
            {usuariosFiltrados.map((u) => (
              <tr key={u.cedula}>
                <td>{u.apellidos} {u.nombres}</td>
                <td>{u.carrera}</td>
                <td>{obtenerNombreRol(u.rol_id)}</td>
                <td>
                  <span className={u.estado === "Activo" ? "estado-activo" : "estado-inactivo"}>
                    {u.estado}
                  </span>
                </td>
                <td>{u.area_trabajo}</td>
                <td>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={u.estado === "Activo"}
                      onChange={() => cambiarEstadoUsuario(u.cedula, u.estado)}
                    />
                    <span className="slider round"></span>
                  </label>
                </td>
                <td>
                  <button className="editar-btn" onClick={() => abrirModalEditar(u)}>Editar</button>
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
              <h3>✏️ Editar usuario</h3>
              <span className="modal-close" onClick={() => setMostrarModal(false)}>×</span>
            </div>
            <p className="modal-subtitulo">{usuarioEditar.nombres} {usuarioEditar.apellidos}</p>
            <div className="form-grid">
              <input name="apellidos" value={formulario.apellidos} onChange={handleChange} placeholder="Apellidos" />
              <input name="nombres" value={formulario.nombres} onChange={handleChange} placeholder="Nombres" />
              <input name="carrera" value={formulario.carrera} onChange={handleChange} placeholder="Carrera" />
              <input type="date" name="fecha_nacimiento" value={formulario.fecha_nacimiento} onChange={handleChange} />
              <select name="genero" value={formulario.genero} onChange={handleChange}>
                <option value="">Seleccione género</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
              </select>
              <input type="password" name="password" value={formulario.password} onChange={handleChange} placeholder="Nueva contraseña (opcional)" />
              <select name="rol_id" value={formulario.rol_id} onChange={handleChange}>
                <option value="">Seleccione rol</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.nombre}</option>
                ))}
              </select>
              <input name="area_trabajo" value={formulario.area_trabajo} onChange={handleChange} placeholder="Área de trabajo" />
            </div>
            <div className="editar-acciones">
              <button className="registrar-btn" onClick={guardarCambios}>💾 Guardar cambios</button>
              <button className="volver-btn" onClick={() => setMostrarModal(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerUsuariosPage;
