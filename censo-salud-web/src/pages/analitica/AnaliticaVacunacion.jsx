import React, { useEffect, useState } from "react";
import api from "../../services/api"; // ✅ usamos api centralizada
import GraficoPastel from "./GraficoPastel";
import { COLORES_VACUNACION } from "../../utils/coloresVacunacion";
import exportarAExcel from "../../utils/exportarExcel";

const AnaliticaVacunacion = ({ filtros, token }) => {
  const [dataRegular, setDataRegular] = useState(null);
  const [dataCampania, setDataCampania] = useState(null);

  useEffect(() => {
    if (!filtros) return;

    const obtenerDatos = async () => {
      try {
        const [resReg, resCamp] = await Promise.all([
          api.get("/analitica/vacunacion/regular", {
            headers: { Authorization: `Bearer ${token}` },
            params: filtros,
          }),
          api.get("/analitica/vacunacion/campania", {
            headers: { Authorization: `Bearer ${token}` },
            params: filtros,
          }),
        ]);
        setDataRegular(resReg.data);
        setDataCampania(resCamp.data);
      } catch (error) {
        console.error("Error al obtener datos de vacunación:", error);
      }
    };

    obtenerDatos();
  }, [filtros, token]);

  const formatear = (data) => [
    {
      name: "Colocada",
      value: data.colocada || 0,
      color: COLORES_VACUNACION["Colocada"],
    },
    {
      name: "No Colocada",
      value: data.noColocada || 0,
      color: COLORES_VACUNACION["No Colocada"],
    },
  ];

  const exportar = (tipo) => {
    const titulo =
      tipo === "regular"
        ? "Vacunación Regular - No Colocadas"
        : "Vacunación por Campaña - No Colocadas";
    const tipoExport = tipo === "regular" ? "vacunacion-regular" : "vacunacion-campania";

    exportarAExcel({ tipo: tipoExport, titulo, filtros, token });
  };

  if (!dataRegular && !dataCampania) {
    return <p className="mensaje-vacio">No hay datos para mostrar.</p>;
  }

  return (
    <div className="graficos-container">
      {dataRegular && (
        <div className="grafico-card">
          <h3>Vacunación Regular</h3>
          <GraficoPastel datos={formatear(dataRegular)} />
          <button className="btn-exportar" onClick={() => exportar("regular")}>
            📥 Exportar no colocadas (Regular)
          </button>
        </div>
      )}

      {dataCampania && (
        <div className="grafico-card">
          <h3>Vacunación por Campaña</h3>
          <GraficoPastel datos={formatear(dataCampania)} />
          <button className="btn-exportar" onClick={() => exportar("campania")}>
            📥 Exportar no colocadas (Campaña)
          </button>
        </div>
      )}
    </div>
  );
};

export default AnaliticaVacunacion;
