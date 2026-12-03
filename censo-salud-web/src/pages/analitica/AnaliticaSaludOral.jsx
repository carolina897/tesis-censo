import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../config";
import GraficoBarras from "./GraficoBarras";
import GraficoHistograma from "./GraficoHistograma";
import { COLORES_SALUD_ORAL } from "../../utils/coloresSaludOral";

const AnaliticaSaludOral = ({ filtros, token }) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!filtros) return;

    const obtenerDatos = async () => {
      try {
        let url = `${API_BASE}/analitica/salud-oral`;
        if (filtros.modo === "histograma") {
          url = `${API_BASE}/analitica/salud-oral/histograma`;
        }

        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` },
          params: filtros,
        });
        setData(res.data);
      } catch (error) {
        console.error("❌ Error al obtener datos de salud oral:", error);
      }
    };

    obtenerDatos();
  }, [filtros, token]);

  const generarDatos = (obj) =>
    Object.entries(obj || {}).map(([key, value]) => ({
      name: key.trim(),
      value,
      color: COLORES_SALUD_ORAL[key.trim()] || "#8884d8",
    }));

  if (!data) {
    return <p className="mensaje-vacio">No hay datos para mostrar.</p>;
  }

  // 🔹 Modo normal → barras
  if (!filtros.modo || filtros.modo !== "histograma") {
    return (
      <div className="graficos-container">
        {data.morbilidad && (
          <GraficoBarras
            titulo="Morbilidad Bucal"
            datos={generarDatos(data.morbilidad)}
            tipo="salud-oral-morbilidad"
            filtros={filtros}
            token={token}
            total={data.totalMorbilidad}
            mostrarTotal={true}
          />
        )}
        {data.prevencion && (
          <GraficoBarras
            titulo="Prevención Bucal"
            datos={generarDatos(data.prevencion)}
            tipo="salud-oral-prevencion"
            filtros={filtros}
            token={token}
            total={data.totalPrevencion}
            mostrarTotal={true}
          />
        )}
      </div>
    );
  }

  // 🔹 Modo histograma comparativo
  return (
    <div className="graficos-container">
      {data.morbilidad && (
        <GraficoHistograma titulo="Morbilidad Bucal" datos={data.morbilidad} />
      )}
      {data.prevencion && (
        <GraficoHistograma titulo="Prevención Bucal" datos={data.prevencion} />
      )}
    </div>
  );
};

export default AnaliticaSaludOral;
