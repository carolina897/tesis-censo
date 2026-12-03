const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// ✅ Obtener todos los estudiantes precargados
router.get("/", verificarToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM estudiantes_precargados
      ORDER BY cedula ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error al obtener estudiantes precargados:", error.message);
    res.status(500).json({ error: "Error al obtener estudiantes precargados" });
  }
});

// ✅ Buscar estudiante por cédula
router.get("/:cedula", verificarToken, async (req, res) => {
  const { cedula } = req.params;

  try {
    const result = await pool.query(`
      SELECT * FROM estudiantes_precargados
      WHERE cedula = $1
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Estudiante no encontrado en precargados" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error en GET /estudiantes_precargados/:cedula:", error.message);
    res.status(500).json({ error: "Error al buscar estudiante precargado" });
  }
});

// ✅ Nuevo endpoint: Carga masiva desde archivo Excel
const multer = require("multer");
const { procesarArchivoExcel } = require("../cargarEstudiantesWeb");

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post(
  "/cargar-masivo",
  verificarToken,
  verificarRol(["admin"]),
  upload.array("archivos"),
  async (req, res) => {
    try {
      const archivos = req.files;

      if (!archivos || archivos.length === 0) {
        return res.status(400).json({ error: "No se recibieron archivos." });
      }

      let totalInsertados = 0;

      for (const archivo of archivos) {
        const cantidad = await procesarArchivoExcel(archivo.buffer);
        totalInsertados += cantidad;
      }

      res.status(200).json({
        mensaje: "✅ Estudiantes cargados exitosamente.",
        cantidad: totalInsertados
      });
    } catch (error) {
      console.error("❌ Error en POST /estudiantes_precargados/cargar-masivo:", error.message);
      res.status(500).json({ error: "Error al procesar los archivos" });
    }
  }
);

// 🗑️ Eliminar todos los estudiantes precargados (solo admin)
router.delete(
  "/eliminar-todos",
  verificarToken,
  verificarRol(["admin"]),
  async (req, res) => {
    try {
      await pool.query("DELETE FROM estudiantes_precargados");
      res.status(200).json({ mensaje: "✅ Todos los estudiantes precargados han sido eliminados." });
    } catch (error) {
      console.error("❌ Error al eliminar estudiantes precargados:", error.message);
      res.status(500).json({ error: "Error al eliminar los estudiantes precargados" });
    }
  }
);

module.exports = router;
