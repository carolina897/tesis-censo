const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");
const ExcelJS = require("exceljs");

/**
 * 📌 Totales de encuestas por encuestador
 */
router.get("/", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  try {
    const { cedula_nombre, anio, mes } = req.query;
    let filtro = "";
    const params = [];

    if (cedula_nombre) {
      filtro += ` AND (u.cedula ILIKE $${params.length + 1} OR u.nombres ILIKE $${params.length + 1} OR u.apellidos ILIKE $${params.length + 1})`;
      params.push(`%${cedula_nombre}%`);
    }
    if (anio) {
      filtro += ` AND EXTRACT(YEAR FROM e.fecha) = $${params.length + 1}`;
      params.push(anio);
    }
    if (mes) {
      filtro += ` AND EXTRACT(MONTH FROM e.fecha) = $${params.length + 1}`;
      params.push(mes);
    }

    const result = await pool.query(
      `
      SELECT u.id as usuario_id, u.cedula, u.nombres, u.apellidos,
             COUNT(e.id) AS total_encuestas
      FROM encuestas e
      JOIN usuarios u ON u.id = e.usuario_id
      WHERE 1=1 ${filtro}
      GROUP BY u.id, u.cedula, u.nombres, u.apellidos
      ORDER BY total_encuestas DESC
      `,
      params
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error totales:", err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

/**
 * 📌 Detalle de encuestas de un encuestador
 */
router.get("/detalle", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  try {
    const { usuario_id, anio, mes } = req.query;
    if (!usuario_id) {
      return res.status(400).json({ error: "Falta usuario_id" });
    }

    let filtro = " AND e.usuario_id = $1";
    const params = [usuario_id];

    if (anio) {
      filtro += ` AND EXTRACT(YEAR FROM e.fecha) = $${params.length + 1}`;
      params.push(anio);
    }
    if (mes) {
      filtro += ` AND EXTRACT(MONTH FROM e.fecha) = $${params.length + 1}`;
      params.push(mes);
    }

    const result = await pool.query(
      `
      SELECT e.id, e.fecha, e.tipo_encuesta, e.cedula_estudiante,
             u.nombres || ' ' || u.apellidos AS encuestador
      FROM encuestas e
      JOIN usuarios u ON u.id = e.usuario_id
      WHERE 1=1 ${filtro}
      ORDER BY e.fecha DESC
      `,
      params
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error detalle:", err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

/**
 * 📌 Exportar a Excel (totales)
 */
router.get("/exportar/totales", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  try {
    const { cedula_nombre, anio, mes } = req.query;
    let filtro = "";
    const params = [];

    if (cedula_nombre) {
      filtro += ` AND (u.cedula ILIKE $${params.length + 1} OR u.nombres ILIKE $${params.length + 1} OR u.apellidos ILIKE $${params.length + 1})`;
      params.push(`%${cedula_nombre}%`);
    }
    if (anio) {
      filtro += ` AND EXTRACT(YEAR FROM e.fecha) = $${params.length + 1}`;
      params.push(anio);
    }
    if (mes) {
      filtro += ` AND EXTRACT(MONTH FROM e.fecha) = $${params.length + 1}`;
      params.push(mes);
    }

    const result = await pool.query(
      `
      SELECT u.cedula, u.nombres, u.apellidos,
             COUNT(e.id) AS total_encuestas
      FROM encuestas e
      JOIN usuarios u ON u.id = e.usuario_id
      WHERE 1=1 ${filtro}
      GROUP BY u.cedula, u.nombres, u.apellidos
      ORDER BY total_encuestas DESC
      `,
      params
    );

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Totales");

    worksheet.columns = [
      { header: "Cédula", key: "cedula", width: 15 },
      { header: "Nombres", key: "nombres", width: 25 },
      { header: "Apellidos", key: "apellidos", width: 25 },
      { header: "Total Encuestas", key: "total_encuestas", width: 18 },
    ];

    result.rows.forEach(row => worksheet.addRow(row));

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=totales_encuestadores.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error("Error exportar totales:", err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

/**
 * 📌 Exportar a Excel (detalle)
 */
router.get("/exportar/detalle", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  try {
    const { usuario_id, anio, mes } = req.query;
    if (!usuario_id) {
      return res.status(400).json({ error: "Falta usuario_id" });
    }

    let filtro = " AND e.usuario_id = $1";
    const params = [usuario_id];

    if (anio) {
      filtro += ` AND EXTRACT(YEAR FROM e.fecha) = $${params.length + 1}`;
      params.push(anio);
    }
    if (mes) {
      filtro += ` AND EXTRACT(MONTH FROM e.fecha) = $${params.length + 1}`;
      params.push(mes);
    }

    const result = await pool.query(
      `
      SELECT e.fecha, e.tipo_encuesta, e.cedula_estudiante,
             u.nombres || ' ' || u.apellidos AS encuestador
      FROM encuestas e
      JOIN usuarios u ON u.id = e.usuario_id
      WHERE 1=1 ${filtro}
      ORDER BY e.fecha DESC
      `,
      params
    );

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Detalle");

    worksheet.columns = [
      { header: "Fecha", key: "fecha", width: 20 },
      { header: "Tipo Encuesta", key: "tipo_encuesta", width: 20 },
      { header: "Cédula Estudiante", key: "cedula_estudiante", width: 20 },
      { header: "Encuestador", key: "encuestador", width: 30 },
    ];

    result.rows.forEach(row => {
      worksheet.addRow({
        fecha: new Date(row.fecha).toLocaleString("es-EC"),
        tipo_encuesta: row.tipo_encuesta,
        cedula_estudiante: row.cedula_estudiante,
        encuestador: row.encuestador,
      });
    });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=detalle_encuestadores.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error("Error exportar detalle:", err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

module.exports = router;
