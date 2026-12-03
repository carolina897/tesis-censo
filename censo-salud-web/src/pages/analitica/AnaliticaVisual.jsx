import React, { useEffect, useState } from "react";
import api from "../../services/api"; // ✅ usamos cliente api centralizado
import GraficoPastel from "./GraficoPastel";
import exportarAExcel from "../../utils/exportarExcel";

const COLORES = {
  "CON ERROR DE REFRACCIÓN": "#D0021B",
  "SIN ERROR DE REFRACCIÓN": "#7ED321",
};

const AnaliticaVisual = ({ filtros, token }) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!token || !filtros || !filtros.unidad_id) return;

    const obtenerDatos = async () => {
      try {
        const res = await api.get("/analitica/tamizaje", {
          headers: { Authorization: `Bearer ${token}` },
          params: filtros,
        });

        const resultado = res.data;

        const datos = [
          {
            name: "CON ERROR DE REFRACCIÓN",
            value: resultado.conErrorRefraccion,
            color: COLORES["CON ERROR DE REFRACCIÓN"],
          },
          {
            name: "SIN ERROR DE REFRACCIÓN",
            value: resultado.sinErrorRefraccion,
            color: COLORES["SIN ERROR DE REFRACCIÓN"],
          },
        ];

        setData(datos);
      } catch (error) {
        console.error("Error al obtener datos de tamizaje visual:", error.message);
        setData([]);
      }
    };

    obtenerDatos();
  }, [filtros, token]);

  const handleExportar = () => {
    exportarAExcel({
      tipo: "visual",
      titulo: "Tamizaje Visual - Con Error de Refracción",
      filtros,
      token,
    });
  };

  if (!data) {
    return <p className="mensaje-vacio">Cargando datos de tamizaje visual...</p>;
  }

  if (data.every((d) => d.value === 0)) {
    return <p className="mensaje-vacio">No hay datos disponibles para Tamizaje Visual.</p>;
  }

  return (
    <div className="graficos-container">
      <GraficoPastel
        titulo="Tamizaje Visual"
        datos={data}
        filtros={filtros}
        token={token}
      />
      <button className="btn-exportar" onClick={handleExportar}>
        📥 Exportar casos con error de refracción
      </button>
    </div>
  );
};

export default AnaliticaVisual;
