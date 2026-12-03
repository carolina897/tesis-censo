import React, { useEffect, useState } from "react";
import api from "../../services/api"; // ✅ Usamos api centralizada
import GraficoPastel from "./GraficoPastel";
import { COLORES_SI_NO } from "../../utils/coloresGenerales";
import exportarAExcel from "../../utils/exportarExcel";

const TITULOS = {
  riesgos_vectores:
    "¿Has Participado De Alguna Actividad Que Promueva La Eliminación De Riesgos Ante La Presencia De Vectores?",
  espacios_saludables:
    "¿Has Participado De Alguna Actividad Que Promueva La Generación De Espacios Saludables Como Huertos Escolares, Senderos Para Caminar, Etc.?",
  lavado_manos:
    "¿Has Participado En Actividades Que Fomenten Un Correcto Lavado De Manos?",
  agua_segura:
    "¿Has Participado En Talleres Capacitaciones Sobre La Importancia Del Consumo De Agua Segura?",
};

const AnaliticaHigiene = ({ filtros, token }) => {
  const [datos, setDatos] = useState({});
  const [medias, setMedias] = useState({});

  useEffect(() => {
    const config = { headers: { Authorization: `Bearer ${token}` } };

    const obtenerDatos = async () => {
      try {
        const res = await api.get("/analitica/higiene", {
          ...config,
          params: filtros,
        });

        const agrupados = {};
        for (let item of res.data) {
          const clave = item.pregunta;
          const esSi = item.respuesta === true;

          if (!agrupados[clave]) agrupados[clave] = { "Sí": 0, "No": 0 };

          if (esSi) agrupados[clave]["Sí"] += parseInt(item.cantidad);
          else agrupados[clave]["No"] += parseInt(item.cantidad);
        }

        const procesados = {};
        for (let clave of Object.keys(agrupados)) {
          procesados[clave] = [
            {
              nombre: "Sí",
              valor: agrupados[clave]["Sí"] || 0,
              color: COLORES_SI_NO[1],
            },
            {
              nombre: "No",
              valor: agrupados[clave]["No"] || 0,
              color: COLORES_SI_NO[0],
            },
          ];
        }

        setDatos(procesados);
      } catch (error) {
        console.error("❌ Error al cargar datos de higiene:", error);
      }
    };

    const obtenerMedias = async () => {
      try {
        const res = await api.get("/analitica/higiene/media", {
          ...config,
          params: filtros,
        });
        setMedias(res.data);
      } catch (error) {
        console.error("❌ Error al cargar medias:", error);
      }
    };

    obtenerDatos();
    obtenerMedias();
  }, [filtros, token]);

  const handleExportar = () => {
    exportarAExcel({
      tipo: "higiene",
      titulo: "Estudiantes con respuesta NO en preguntas de Higiene y Saneamiento",
      filtros,
      token,
    });
  };

  const clavesMedias = {
    riesgos_vectores: "media_vectores",
    espacios_saludables: "media_espacios_saludables",
    lavado_manos: "media_lavado_manos",
    agua_segura: "media_agua_segura",
  };

  return (
    <div className="graficos-container">
      {Object.keys(TITULOS).map((clave) => (
        <div className="grafico-card" key={clave}>
          <GraficoPastel
            titulo={TITULOS[clave]}
            datos={datos[clave] || []}
            colores={COLORES_SI_NO}
          />
          <p style={{ textAlign: "center", marginTop: 10 }}>
            ✅ Media de participación: <strong>{medias[clavesMedias[clave]] ?? "0"}</strong> veces
          </p>
        </div>
      ))}

      <button className="btn-exportar" onClick={handleExportar}>
        📤 Exportar estudiantes con respuestas "NO"
      </button>
    </div>
  );
};

export default AnaliticaHigiene;
