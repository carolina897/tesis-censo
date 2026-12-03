// src/pages/analitica/AnaliticaSaludMental.jsx
import React, { useEffect, useState } from "react";
import api from "../../services/api"; // ✅ usamos api centralizada
import GraficoPastel from "./GraficoPastel";
import { COLORES_SALUD_MENTAL } from "../../utils/coloresSaludMental";
import exportarAExcel from "../../utils/exportarExcel";

const AnaliticaSaludMental = ({ filtros, token }) => {
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        const res = await api.get("/analitica/salud-mental", {
          headers: { Authorization: `Bearer ${token}` },
          params: filtros,
        });
        setDatos(res.data);
      } catch (error) {
        console.error("❌ Error al obtener datos de salud mental:", error);
      }
    };

    if (filtros) fetchDatos();
  }, [filtros, token]);

  const generarDatos = (obj, etiquetas) =>
    obj
      ? [
          { name: etiquetas[0], value: obj.con, color: COLORES_SALUD_MENTAL.si },
          { name: etiquetas[1], value: obj.sin, color: COLORES_SALUD_MENTAL.no },
        ]
      : [];

  const handleExportar = async (tipo, titulo) => {
    await exportarAExcel({
      tipo,
      titulo,
      filtros,
      token,
    });
  };

  if (!datos) {
    return <p className="mensaje-vacio">No hay datos para mostrar.</p>;
  }

  return (
    <div className="graficos-container">
      <div className="grafico-card">
        <GraficoPastel
          titulo="📛 Antecedentes de Violencia 💢"
          datos={generarDatos(datos.violencia, ["Con antecedentes", "Sin antecedentes"])}
        />
        <button
          className="btn-exportar"
          onClick={() => handleExportar("violencia", "Antecedentes de Violencia")}
        >
          Exportar a Excel
        </button>
      </div>

      <div className="grafico-card">
        <GraficoPastel
          titulo="🍷🚬💊 Consumo de Sustancias"
          datos={generarDatos(datos.consumo, ["Con consumo", "Sin consumo"])}
        />
        <button
          className="btn-exportar"
          onClick={() => handleExportar("consumo", "Consumo de Sustancias")}
        >
          Exportar a Excel
        </button>
      </div>

      <div className="grafico-card">
        <GraficoPastel
          titulo="😔🧠 Estado Emocional"
          datos={generarDatos(datos.emocional, ["Con riesgo emocional", "Sin riesgo emocional"])}
        />
        <button
          className="btn-exportar"
          onClick={() => handleExportar("emocional", "Estado Emocional")}
        >
          Exportar a Excel
        </button>
      </div>
    </div>
  );
};

export default AnaliticaSaludMental;
