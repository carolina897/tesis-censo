import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { toast } from "react-toastify";
import { API_BASE } from "../config";

const exportarExcel = async ({ tipo, titulo, filtros, token }) => {
  try {
    let endpoint = "";
    if (tipo === "visual") {
      endpoint = `${API_BASE}/analitica/tamizaje/detalle`;
    } else if (["imc", "peso", "talla"].includes(tipo)) {
      endpoint = `${API_BASE}/analitica/nutricion/detalle`;
    } else if (tipo === "vacunacion-regular") {
      endpoint = `${API_BASE}/analitica/vacunacion/regular/detalle`;
    } else if (tipo === "vacunacion-campania") {
      endpoint = `${API_BASE}/analitica/vacunacion/campania/detalle`;
    } else if (tipo === "salud-oral-morbilidad") {
      endpoint = `${API_BASE}/analitica/salud-oral/detalle-morbilidad`;
    } else if (tipo === "salud-oral-prevencion") {
      endpoint = `${API_BASE}/analitica/salud-oral/detalle-prevencion`;
    } else if (["violencia", "consumo", "emocional"].includes(tipo)) {
      endpoint = `${API_BASE}/analitica/salud-mental/detalle`;
    } else if (tipo === "higiene") {
      endpoint = `${API_BASE}/analitica/higiene/detalle`;
    } else {
      toast.error("❌ Tipo de reporte no soportado.");
      return;
    }

    const esNutricion = ["imc", "peso", "talla"].includes(tipo);
    const esSaludMental = ["violencia", "consumo", "emocional"].includes(tipo);
    const params = esNutricion || esSaludMental ? { tipo, ...filtros } : filtros;

    const res = await axios.get(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
      params,
    });

    const datos = res.data;
    if (!datos || datos.length === 0) {
      toast.warning(`⚠️ No hay datos para exportar en: ${titulo}`);
      return;
    }

    let datosFormateados = [];

    if (tipo === "visual") {
      datosFormateados = datos.map((r) => ({
        "Fecha de Encuesta": new Date(r.fecha_encuesta).toLocaleDateString("es-EC"),
        "Apellidos": r.apellidos,
        "Nombres": r.nombres,
        "Edad": r.edad,
        "Curso": r.curso,
        "Profesor/a": r.profesor,
        "Encuestador": r.encuestador,   // 🔹 agregado
        "Sin Lentes OD": r.od_sin_lentes,
        "Sin Lentes OI": r.oi_sin_lentes,
        "Con Lentes OD": r.od_con_lentes,
        "Con Lentes OI": r.oi_con_lentes,
        "Resultado": r.resultado,
      }));
    } else if (esNutricion) {
      datosFormateados = datos.map((r) => {
        const base = {
          "Fecha de Encuesta": new Date(r.fecha_encuesta).toLocaleDateString("es-EC"),
          "Apellidos": r.apellidos,
          "Nombres": r.nombres,
          "Edad": r.edad,
          "Curso": r.curso,
          "Profesor/a": r.profesor,
          "Encuestador": r.encuestador,   // 🔹 agregado
        };

        if (tipo === "imc") {
          base["Estado IMC"] = r.estado_imc || "";
        } else if (tipo === "peso") {
          base["Peso para Edad"] = r.peso_para_edad || "";
        } else if (tipo === "talla") {
          base["Talla para Edad"] = r.talla_para_edad || "";
        }

        return base;
      });
    } else if (tipo.startsWith("vacunacion")) {
      datosFormateados = datos.map((r) => ({
        "Apellidos": r.apellidos,
        "Nombres": r.nombres,
        "Cédula": r.cedula,
        "Edad": r.edad,
        "Curso": r.curso,
        "Profesor/a": r.profesor,
        "Encuestador": r.encuestador,   // 🔹 agregado
        "Vacuna": r.vacuna,
        "Estado": r.estado,
        "Fecha": r.fecha ? new Date(r.fecha).toLocaleDateString("es-EC") : "Sin fecha",
      }));
    } else if (tipo === "salud-oral-morbilidad") {
      datosFormateados = datos.map((r) => ({
        "Fecha de Encuesta": new Date(r.fecha_encuesta).toLocaleDateString("es-EC"),
        "Apellidos": r.apellidos,
        "Nombres": r.nombres,
        "Edad": r.edad,
        "Curso": r.curso,
        "Profesor/a": r.profesor,
        "Encuestador": r.encuestador,   // 🔹 agregado
        "Cariadas (Sup)": r.cariadas_sup,
        "Cariadas (Inf)": r.cariadas_inf,
        "Obturadas (Sup)": r.obturadas_sup,
        "Obturadas (Inf)": r.obturadas_inf,
        "Perdidas (Sup)": r.perdidas_sup,
        "Perdidas (Inf)": r.perdidas_inf,
        "Sanas (Sup)": r.sanas_sup,
        "Sanas (Inf)": r.sanas_inf,
        "Total Piezas": r.total_piezas,
        "No Aplica": r.piezas_no_aplica,
      }));
    } else if (tipo === "salud-oral-prevencion") {
      datosFormateados = datos.map((r) => ({
        "Fecha de Encuesta": new Date(r.fecha_encuesta).toLocaleDateString("es-EC"),
        "Apellidos": r.apellidos,
        "Nombres": r.nombres,
        "Edad": r.edad,
        "Curso": r.curso,
        "Profesor/a": r.profesor,
        "Encuestador": r.encuestador,   // 🔹 agregado
        "Placa Bacteriana / Profilaxis": r.placa_bacteriana === "SÍ" ? r.fecha_placa : "NO",
        "Necesita Flúor": r.fluor === "SÍ" ? r.fecha_fluor : "NO",
        "Necesita Sellantes": r.sellantes === "SÍ" ? r.fecha_sellantes : "NO",
      }));
    } else if (esSaludMental) {
      datosFormateados = datos.map((r) => ({
        "Fecha de Encuesta": new Date(r.fecha_encuesta).toLocaleDateString("es-EC"),
        "Apellidos": r.apellidos,
        "Nombres": r.nombres,
        "Edad": r.edad,
        "Curso": r.curso,
        "Profesor/a": r.profesor,
        "Encuestador": r.encuestador,   // 🔹 agregado
        "Resultado": r.resultado,
      }));
    } else if (tipo === "higiene") {
      datosFormateados = datos.map((r) => {
        const fila = {
          "Fecha de Encuesta": r["Fecha de Encuesta"],
          "Apellidos": r["Apellidos"],
          "Nombres": r["Nombres"],
          "Sexo": r["Sexo"],
          "Edad": r["Edad"],
          "Curso": r["Curso"],
          "Profesor/a": r["Profesor"],
          "Encuestador": r["Encuestador"],   // 🔹 agregado
        };

        if (r["¿Participa en eliminación de riesgos de vectores?"] === "NO")
          fila["¿Participa en eliminación de riesgos de vectores?"] = "NO";
        if (r["¿Participa en espacios saludables?"] === "NO")
          fila["¿Participa en espacios saludables?"] = "NO";
        if (r["¿Participa en lavado de manos?"] === "NO")
          fila["¿Participa en lavado de manos?"] = "NO";
        if (r["¿Participa en consumo de agua segura?"] === "NO")
          fila["¿Participa en consumo de agua segura?"] = "NO";

        return fila;
      });
    }

    const ws = XLSX.utils.json_to_sheet(datosFormateados, { origin: "A1" });
    const cabeceras = Object.keys(datosFormateados[0]);
    ws["!cols"] = cabeceras.map(() => ({ wch: 22 }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Reporte");

    const nombreArchivo = `Reporte_${titulo.replace(/\s/g, "_")}.xlsx`;
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(blob, nombreArchivo);
  } catch (error) {
    console.error("❌ Error al exportar:", error.message);
    toast.error("❌ Error al exportar el reporte.");
  }
};

export default exportarExcel;
