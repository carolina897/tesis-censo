const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// Función para validar UUIDs
const esUUIDValido = (id) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

// ✅ Obtener todos los registros de tamizaje visual
router.get("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tamizaje_visual ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /tamizaje_visual:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener un registro de tamizaje visual por ID
router.get("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const result = await pool.query("SELECT * FROM tamizaje_visual WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Registro de tamizaje visual no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en GET /tamizaje_visual/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener TODOS los registros de tamizaje visual por cédula
router.get("/cedula/:cedula", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  try {
    const { cedula } = req.params;

    const result = await pool.query(`
      SELECT tv.*, e.nombres, e.apellidos
      FROM tamizaje_visual tv
      JOIN encuestas enc ON enc.id = tv.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      WHERE e.cedula = $1
      ORDER BY tv.id DESC
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: "No hay registros de tamizaje visual para esta cédula" });
    }

    res.json(result.rows); // ✅ Devuelve todos los registros
  } catch (err) {
    console.error("❌ Error en GET /tamizaje_visual/cedula/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Crear un nuevo registro de tamizaje visual
router.post("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const {
      encuesta_id,
      ojo_izquierdo_sin_lentes,
      ojo_derecho_sin_lentes,
      ojo_izquierdo_con_lentes,
      ojo_derecho_con_lentes,
      resultado_sin_lentes,
      resultado_con_lentes,
    } = req.body;

    if (!esUUIDValido(encuesta_id)) {
      return res.status(400).json({ error: "El ID de la encuesta no es válido" });
    }

    const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
    if (encuestaExiste.rows.length === 0) {
      return res.status(400).json({ error: "La encuesta no existe" });
    }

    const result = await pool.query(
      `INSERT INTO tamizaje_visual 
      (id, encuesta_id, ojo_izquierdo_sin_lentes, ojo_derecho_sin_lentes, ojo_izquierdo_con_lentes, ojo_derecho_con_lentes, resultado_sin_lentes, resultado_con_lentes) 
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7) 
      RETURNING *`,
      [
        encuesta_id,
        ojo_izquierdo_sin_lentes,
        ojo_derecho_sin_lentes,
        ojo_izquierdo_con_lentes,
        ojo_derecho_con_lentes,
        resultado_sin_lentes,
        resultado_con_lentes,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /tamizaje_visual:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Actualizar un registro de tamizaje visual
router.put("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      ojo_izquierdo_sin_lentes,
      ojo_derecho_sin_lentes,
      ojo_izquierdo_con_lentes,
      ojo_derecho_con_lentes,
      resultado_sin_lentes,
      resultado_con_lentes,
    } = req.body;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const registroExiste = await pool.query("SELECT id FROM tamizaje_visual WHERE id = $1", [id]);
    if (registroExiste.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    const result = await pool.query(
      `UPDATE tamizaje_visual SET 
        ojo_izquierdo_sin_lentes = $1, 
        ojo_derecho_sin_lentes = $2, 
        ojo_izquierdo_con_lentes = $3, 
        ojo_derecho_con_lentes = $4, 
        resultado_sin_lentes = $5,
        resultado_con_lentes = $6
      WHERE id = $7 RETURNING *`,
      [
        ojo_izquierdo_sin_lentes,
        ojo_derecho_sin_lentes,
        ojo_izquierdo_con_lentes,
        ojo_derecho_con_lentes,
        resultado_sin_lentes,
        resultado_con_lentes,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en PUT /tamizaje_visual/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Eliminar un registro de tamizaje visual
router.delete("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const registroExiste = await pool.query("SELECT id FROM tamizaje_visual WHERE id = $1", [id]);
    if (registroExiste.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    await pool.query("DELETE FROM tamizaje_visual WHERE id = $1", [id]);
    res.json({ message: "Registro eliminado correctamente" });
  } catch (err) {
    console.error("❌ Error en DELETE /tamizaje_visual/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Sincronizar registros desde Flutter
router.post("/sincronizar", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const { registros } = req.body;

    if (!Array.isArray(registros) || registros.length === 0) {
      return res.status(400).json({ error: "No se enviaron registros válidos" });
    }

    let insertados = 0;

    for (const registro of registros) {
      const {
        id,
        encuesta_id,
        ojo_izquierdo_sin_lentes,
        ojo_derecho_sin_lentes,
        ojo_izquierdo_con_lentes,
        ojo_derecho_con_lentes,
        resultado_sin_lentes,
        resultado_con_lentes,
      } = registro;

      if (!esUUIDValido(id) || !esUUIDValido(encuesta_id)) {
        console.warn(`⛔ UUID inválido: ${id} o ${encuesta_id}`);
        continue;
      }

      const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
      if (encuestaExiste.rows.length === 0) {
        console.warn(`❌ Encuesta no encontrada (omitido): ${encuesta_id}`);
        continue;
      }

      const yaExiste = await pool.query("SELECT id FROM tamizaje_visual WHERE id = $1", [id]);
      if (yaExiste.rows.length > 0) {
        console.log(`⚠️ Registro duplicado (omitido): ${id}`);
        continue;
      }

      await pool.query(
        `INSERT INTO tamizaje_visual (
          id, encuesta_id, ojo_izquierdo_sin_lentes, ojo_derecho_sin_lentes,
          ojo_izquierdo_con_lentes, ojo_derecho_con_lentes,
          resultado_sin_lentes, resultado_con_lentes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          id,
          encuesta_id,
          ojo_izquierdo_sin_lentes,
          ojo_derecho_sin_lentes,
          ojo_izquierdo_con_lentes ?? null,
          ojo_derecho_con_lentes ?? null,
          resultado_sin_lentes,
          resultado_con_lentes ?? null,
        ]
      );

      insertados++;
    }

    res.json({ mensaje: `✅ ${insertados} registros de tamizaje visual sincronizados correctamente` });
  } catch (err) {
    console.error("❌ Error en POST /tamizaje_visual/sincronizar:", err.message);
    res.status(500).json({ error: "Error al sincronizar registros de tamizaje visual" });
  }
});

// ✅ Exportar el router
module.exports = router;
