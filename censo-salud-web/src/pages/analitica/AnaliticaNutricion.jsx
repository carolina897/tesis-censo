import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../config";
import GraficoBarras from "./GraficoBarras";
import GraficoHistograma from "./GraficoHistograma";
import { COLORES_NUTRICION } from "../../utils/coloresNutricion";

const AnaliticaNutricion = ({ filtros, token }) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!filtros) return;

    const obtenerDatos = async () => {
      try {
        let url = `${API_BASE}/analitica/nutricion`;
        if (filtros.modo === "histograma") {
          url = `${API_BASE}/analitica/nutricion/histograma`;
        }

        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` },
          params: filtros,
        });
        setData(res.data);
      } catch (error) {
        console.error("Error al obtener datos de nutrición:", error);
      }
    };

    obtenerDatos();
  }, [filtros, token]);

  const generarDatos = (datos) =>
    Object.entries(datos || {}).map(([key, value]) => {
      const nombre = key.toUpperCase();
      let color = COLORES_NUTRICION[nombre] || "#8884d8";
      if (nombre.includes("RIESGO")) color = "#C9A7F5";
      return { name: nombre, value, color };
    });

  if (!data) {
    return <p className="mensaje-vacio">No hay datos para mostrar.</p>;
  }

  // 🔹 Vista de barras normales
  if (!filtros.modo || filtros.modo !== "histograma") {
    return (
      <div className="graficos-container">
        {data.imc && (
          <GraficoBarras
            titulo="Estado IMC"
            datos={generarDatos(data.imc)}
            tipo="imc"
            filtros={filtros}
            token={token}
            total={data.total}        // ✅ Total de estudiantes
            mostrarTotal={true}       // ✅ Mostrar debajo
          />
        )}
        {data.peso && (
          <GraficoBarras
            titulo="Peso para Edad"
            datos={generarDatos(data.peso)}
            tipo="peso"
            filtros={filtros}
            token={token}
            total={data.total}
            mostrarTotal={true}
          />
        )}
        {data.talla && (
          <GraficoBarras
            titulo="Talla para Edad"
            datos={generarDatos(data.talla)}
            tipo="talla"
            filtros={filtros}
            token={token}
            total={data.total}
            mostrarTotal={true}
          />
        )}
      </div>
    );
  }

  // 🔹 Vista histograma comparativo
  return (
    <div className="graficos-container">
      <GraficoHistograma titulo="Estado IMC" datos={data.imc} />
      <GraficoHistograma titulo="Peso para Edad" datos={data.peso} />
      <GraficoHistograma titulo="Talla para Edad" datos={data.talla} />

      {data.total !== undefined && (
        <p className="texto-total">
          Estudiantes evaluados: {data.total}
        </p>
      )}
    </div>
  );
};

export default AnaliticaNutricion;
