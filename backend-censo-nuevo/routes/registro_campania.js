const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// Función para validar UUIDs
const esUUIDValido = (id) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

// ✅ Obtener todos los registros de campañas
router.get("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM registro_campania ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /registro_campania:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener un registro por ID
router.get("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const result = await pool.query("SELECT * FROM registro_campania WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en GET /registro_campania/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener campañas de vacunación aplicadas por cédula del estudiante
router.get("/cedula/:cedula", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  try {
    const { cedula } = req.params;

    const result = await pool.query(`
      SELECT rc.*, cv.nombre AS nombre_campania, e.nombres, e.apellidos
      FROM registro_campania rc
      JOIN campanias_vacunacion cv ON rc.campania_id = cv.id
      JOIN encuestas enc ON enc.id = rc.encuesta_id
      JOIN estudiantes e ON enc.cedula_estudiante = e.cedula
      WHERE e.cedula = $1
      ORDER BY rc.fecha_vacunacion DESC NULLS LAST
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: "No hay campañas aplicadas para esta cédula" });
    }

    res.json(result.rows); // ✅ Devuelve todos los registros
  } catch (err) {
    console.error("❌ Error en GET /registro_campania/cedula/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Crear un nuevo registro de campaña
router.post("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { encuesta_id, campania_id, fecha_vacunacion } = req.body;

    if (!esUUIDValido(encuesta_id) || !esUUIDValido(campania_id)) {
      return res.status(400).json({ error: "IDs inválidos" });
    }

    const encuesta = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
    const campania = await pool.query("SELECT id FROM campanias_vacunacion WHERE id = $1", [campania_id]);

    if (encuesta.rows.length === 0 || campania.rows.length === 0) {
      return res.status(400).json({ error: "Encuesta o campaña no encontrada" });
    }

    const result = await pool.query(`
      INSERT INTO registro_campania (id, encuesta_id, campania_id, fecha_vacunacion, created_at)
      VALUES (gen_random_uuid(), $1, $2, $3, NOW()) RETURNING *
    `, [encuesta_id, campania_id, fecha_vacunacion]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /registro_campania:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Actualizar registro
router.put("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha_vacunacion } = req.body;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const result = await pool.query(`
      UPDATE registro_campania SET fecha_vacunacion = $1 WHERE id = $2 RETURNING *
    `, [fecha_vacunacion, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en PUT /registro_campania/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Eliminar registro
router.delete("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const result = await pool.query("DELETE FROM registro_campania WHERE id = $1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    res.json({ message: "Registro eliminado correctamente" });
  } catch (err) {
    console.error("❌ Error en DELETE /registro_campania/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Sincronizar desde Flutter
router.post("/sincronizar", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const { registros } = req.body;

    if (!Array.isArray(registros) || registros.length === 0) {
      return res.status(400).json({ error: "No se enviaron registros válidos" });
    }

    let insertados = 0;

    for (const r of registros) {
      const { id, encuesta_id, campania_id, fecha_vacunacion } = r;

      if (!esUUIDValido(id) || !esUUIDValido(encuesta_id) || !esUUIDValido(campania_id)) {
        console.warn(`⛔ ID inválido en registro: ${id}`);
        continue;
      }

      const yaExiste = await pool.query("SELECT id FROM registro_campania WHERE id = $1", [id]);
      if (yaExiste.rows.length > 0) {
        console.log(`⚠️ Registro duplicado (omitido): ${id}`);
        continue;
      }

      await pool.query(`
        INSERT INTO registro_campania (id, encuesta_id, campania_id, fecha_vacunacion, created_at)
        VALUES ($1, $2, $3, $4, NOW())
      `, [id, encuesta_id, campania_id, fecha_vacunacion]);

      insertados++;
    }

    res.json({ mensaje: `✅ ${insertados} registros sincronizados correctamente` });
  } catch (err) {
    console.error("❌ Error en POST /registro_campania/sincronizar:", err.message);
    res.status(500).json({ error: "Error al sincronizar registros" });
  }
});

module.exports = router;
