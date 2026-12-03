import React from "react";
import { Navigate } from "react-router-dom";

const RutaProtegida = ({ children, rolesPermitidos }) => {
  const session = JSON.parse(localStorage.getItem("session"));
  const token = session?.token;
  const rol = session?.rol;

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(rol)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default RutaProtegida;
