const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// Ruta: Avance de encuestas por unidad educativa y curso
router.get("/", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, grado_paralelo } = req.query;

  if (!unidad_id) {
    return res.status(400).json({ error: "Falta el parámetro unidad_id" });
  }

  try {
    const params = [unidad_id];
    let filtro = `WHERE unidad_id = $1`;

    if (grado_paralelo) {
      filtro += ` AND grado_paralelo = $2`;
      params.push(grado_paralelo);
    }

    // 1️⃣ Estudiantes registrados en esa unidad (y curso si aplica)
    const estudiantesRes = await pool.query(
      `SELECT cedula, nombres, apellidos FROM estudiantes ${filtro}`,
      params
    );

    const cedulasEnUnidad = estudiantesRes.rows.map(e => e.cedula);
    const cedulaMap = new Map(); // Para rastrear nombres

    estudiantesRes.rows.forEach(e => {
      cedulaMap.set(e.cedula, `${e.nombres} ${e.apellidos}`);
    });

    // 2️⃣ Buscar esos mismos estudiantes en precargados
    const precargadosRes = await pool.query(`
      SELECT cedula FROM estudiantes_precargados
      WHERE cedula = ANY($1)
    `, [cedulasEnUnidad]);

    const cedulasValidas = precargadosRes.rows.map(e => e.cedula);
    const total = cedulasValidas.length;

    let completas = 0;
    let noRegistradas = 0;
    let ultimaEncuesta = null;

    for (const cedula of cedulasValidas) {
      const encuestasRes = await pool.query(`
        SELECT fecha FROM encuestas
        WHERE cedula_estudiante = $1
        ORDER BY fecha DESC LIMIT 1
      `, [cedula]);

      if (encuestasRes.rows.length > 0) {
        completas++;
        const fecha = encuestasRes.rows[0].fecha;

        if (!ultimaEncuesta || fecha > ultimaEncuesta.fecha) {
          ultimaEncuesta = {
            nombres: cedulaMap.get(cedula) || "",
            cedula,
            fecha
          };
        }
      } else {
        noRegistradas++;
      }
    }

    const porcentajeAvance = total > 0 ? ((completas / total) * 100).toFixed(2) : 0;

    res.json({
      total_estudiantes: total,
      completas,
      no_registradas: noRegistradas,
      porcentaje_avance: parseFloat(porcentajeAvance),
      ultima_encuesta: ultimaEncuesta || null
    });

  } catch (error) {
    console.error("❌ Error en /avance-encuestas:", error.message);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

module.exports = router;
