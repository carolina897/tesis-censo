import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const GraficoPastel = ({ titulo, datos, colores = [] }) => {
  // Detectar nombre y valor de forma flexible
  const getNombre = (d) => d.nombre || d.name;
  const getValor = (d) => d.valor ?? d.value ?? 0;

  const total = datos.reduce((sum, d) => sum + getValor(d), 0);

  return (
    <div className="grafico-card">
      <h3>{titulo}</h3>

      <ResponsiveContainer width="100%" height={420}>
        <PieChart>
          <Pie
            data={datos}
            dataKey={getValor}
            nameKey={getNombre}
            cx="50%"
            cy="50%"
            outerRadius={130}
            label={({ name }) => name}
          >
            {datos.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color || colores[index % colores.length] || "#8884d8"}
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>

      <p>
        <strong>Total:</strong> {total}
      </p>
    </div>
  );
};

export default GraficoPastel;
