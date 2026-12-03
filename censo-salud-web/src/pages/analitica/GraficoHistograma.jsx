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
} from "recharts";
import { COLORES_PERIODOS } from "../../utils/coloresPeriodos";

const GraficoHistograma = ({ titulo, datos }) => {
  return (
    <div className="grafico-card">
      <h3>{titulo}</h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={datos}
          margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="categoria" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar
            dataKey="periodo1"
            fill={COLORES_PERIODOS.periodo1}
            name="Período 1"
          />
          <Bar
            dataKey="periodo2"
            fill={COLORES_PERIODOS.periodo2}
            name="Período 2"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GraficoHistograma;
