import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Login from './pages/Login';
import DashboardPage from './pages/DashboardPage';
import RutaProtegida from './components/RutaProtegida';

import UsuariosMenuPage from './pages/UsuariosMenuPage';
import RegistrarUsuarioPage from './pages/RegistrarUsuarioPage';
import VerUsuariosPage from './pages/VerUsuariosPage';
import VerEstudiantesPage from './pages/VerEstudiantesPage';
import CampaniasVacunacionPage from './pages/CampaniasVacunacionPage';
import VerUnidadesPage from './pages/VerUnidadesPage';
import CargarEstudiantesPage from './pages/CargarEstudiantesPage';
import AvanceEncuestasPage from './pages/AvanceEncuestasPage';
import AnaliticaPage from './pages/analitica/AnaliticaPage'; // ✅ Correctamente desde subcarpeta analitica

const App = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <RutaProtegida rolesPermitidos={["admin", "rector"]}>
              <DashboardPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/usuarios/menu"
          element={
            <RutaProtegida rolesPermitidos={["admin"]}>
              <UsuariosMenuPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/usuarios/registrar"
          element={
            <RutaProtegida rolesPermitidos={["admin"]}>
              <RegistrarUsuarioPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/usuarios/ver"
          element={
            <RutaProtegida rolesPermitidos={["admin"]}>
              <VerUsuariosPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/estudiantes/ver"
          element={
            <RutaProtegida rolesPermitidos={["admin", "rector"]}>
              <VerEstudiantesPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/estudiantes/cargar"
          element={
            <RutaProtegida rolesPermitidos={["admin"]}>
              <CargarEstudiantesPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/campanias"
          element={
            <RutaProtegida rolesPermitidos={["admin"]}>
              <CampaniasVacunacionPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/unidades/ver"
          element={
            <RutaProtegida rolesPermitidos={["admin"]}>
              <VerUnidadesPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/avance-encuestas"
          element={
            <RutaProtegida rolesPermitidos={["admin", "rector"]}>
              <AvanceEncuestasPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/analitica"
          element={
            <RutaProtegida rolesPermitidos={["admin", "rector"]}>
              <AnaliticaPage />
            </RutaProtegida>
          }
        />
      </Routes>

      <ToastContainer
        position="top-center"
        autoClose={2500}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
    </>
  );
};

export default App;
