import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import exportarAExcel from "../../utils/exportarExcel";
import { COLORES_SALUD_ORAL } from "../../utils/coloresSaludOral";

const GraficoBarras = ({
  titulo,
  datos,
  tipo,
  filtros,
  token,
  total,
  mostrarTotal = false, // ✅ nuevo parámetro con valor por defecto
}) => {
  const handleExportar = () => {
    exportarAExcel({ tipo, titulo, filtros, token });
  };

  const obtenerColor = (nombre) => {
    return COLORES_SALUD_ORAL[nombre] || "#8884d8";
  };

  return (
    <div className="grafico-card">
      <h3>{titulo}</h3>
      <ResponsiveContainer width="100%" height={420}>
        <BarChart
          data={datos}
          margin={{ top: 20, right: 30, left: 30, bottom: 60 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="name"
            interval={0}
            angle={0}
            height={60}
            tick={{
              fontSize: 14,
              fill: "#111",
              fontWeight: 600,
              textAnchor: "middle",
            }}
          />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend content={() => null} />
          <Bar dataKey="value">
            {datos.map((entry, index) => (
              <Cell
                key={`bar-${index}`}
                fill={entry.color || obtenerColor(entry.name)}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <ul className="leyenda-personalizada">
        {datos.map((entry, index) => (
          <li key={index}>
            <span
              className="color-box"
              style={{
                backgroundColor: entry.color || obtenerColor(entry.name),
              }}
            ></span>
            {entry.name}
          </li>
        ))}
      </ul>

      {/* ✅ Mostrar solo si se indica */}
      {mostrarTotal && (
        <p><strong>Estudiantes evaluados:</strong> {total ?? "N/D"}</p>
      )}

      {tipo && (
        <button className="btn-exportar" onClick={handleExportar}>
          Exportar Reporte en Excel
        </button>
      )}
    </div>
  );
};

export default GraficoBarras;
