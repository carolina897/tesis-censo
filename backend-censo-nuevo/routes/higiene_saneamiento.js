const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// Función para validar UUIDs
const esUUIDValido = (id) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

// ✅ Obtener todos los registros
router.get("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM higiene_saneamiento ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /higiene_saneamiento:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener por ID
router.get("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const result = await pool.query("SELECT * FROM higiene_saneamiento WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en GET /higiene_saneamiento/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

//// ✅ Obtener TODOS los registros de higiene y saneamiento por cédula
router.get("/cedula/:cedula", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { cedula } = req.params;

    const result = await pool.query(`
      SELECT h.*, e.nombres, e.apellidos
      FROM higiene_saneamiento h
      JOIN encuestas enc ON h.encuesta_id = enc.id
      JOIN estudiantes e ON enc.cedula_estudiante = e.cedula
      WHERE e.cedula = $1
      ORDER BY h.id DESC
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: "No hay registros de higiene y saneamiento para esta cédula" });
    }

    res.json(result.rows); // ✅ Devuelve todos los registros
  } catch (err) {
    console.error("❌ Error en GET /higiene_saneamiento/cedula/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});


// ✅ Crear nuevo
router.post("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const {
      encuesta_id,
      participa_riesgos_vectores, numero_vectores,
      participa_espacios_saludables, numero_espacios_saludables,
      participa_lavado_manos, numero_lavado_manos,
      participa_agua_segura, numero_agua_segura
    } = req.body;

    if (!esUUIDValido(encuesta_id)) {
      return res.status(400).json({ error: "El ID de la encuesta no es válido" });
    }

    const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
    if (encuestaExiste.rows.length === 0) {
      return res.status(400).json({ error: "La encuesta no existe" });
    }

    const result = await pool.query(
      `INSERT INTO higiene_saneamiento (
        id, encuesta_id,
        participa_riesgos_vectores, numero_vectores,
        participa_espacios_saludables, numero_espacios_saludables,
        participa_lavado_manos, numero_lavado_manos,
        participa_agua_segura, numero_agua_segura
      ) VALUES (
        gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9
      ) RETURNING *`,
      [
        encuesta_id,
        participa_riesgos_vectores, numero_vectores,
        participa_espacios_saludables, numero_espacios_saludables,
        participa_lavado_manos, numero_lavado_manos,
        participa_agua_segura, numero_agua_segura
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /higiene_saneamiento:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Actualizar
router.put("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { id } = req.params;

    const {
      participa_riesgos_vectores, numero_vectores,
      participa_espacios_saludables, numero_espacios_saludables,
      participa_lavado_manos, numero_lavado_manos,
      participa_agua_segura, numero_agua_segura
    } = req.body;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const registroExiste = await pool.query("SELECT id FROM higiene_saneamiento WHERE id = $1", [id]);
    if (registroExiste.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    const result = await pool.query(
      `UPDATE higiene_saneamiento SET
        participa_riesgos_vectores = $1, numero_vectores = $2,
        participa_espacios_saludables = $3, numero_espacios_saludables = $4,
        participa_lavado_manos = $5, numero_lavado_manos = $6,
        participa_agua_segura = $7, numero_agua_segura = $8
      WHERE id = $9 RETURNING *`,
      [
        participa_riesgos_vectores, numero_vectores,
        participa_espacios_saludables, numero_espacios_saludables,
        participa_lavado_manos, numero_lavado_manos,
        participa_agua_segura, numero_agua_segura,
        id
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en PUT /higiene_saneamiento/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Eliminar
router.delete("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const registroExiste = await pool.query("SELECT id FROM higiene_saneamiento WHERE id = $1", [id]);
    if (registroExiste.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    await pool.query("DELETE FROM higiene_saneamiento WHERE id = $1", [id]);
    res.json({ message: "Registro eliminado correctamente" });
  } catch (err) {
    console.error("❌ Error en DELETE /higiene_saneamiento/:id:", err.message);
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

    for (const registro of registros) {
      const {
        id, encuesta_id,
        participa_riesgos_vectores, numero_vectores,
        participa_espacios_saludables, numero_espacios_saludables,
        participa_lavado_manos, numero_lavado_manos,
        participa_agua_segura, numero_agua_segura
      } = registro;

      if (!esUUIDValido(id) || !esUUIDValido(encuesta_id)) continue;

      const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
      if (encuestaExiste.rows.length === 0) continue;

      const yaExiste = await pool.query("SELECT id FROM higiene_saneamiento WHERE id = $1", [id]);
      if (yaExiste.rows.length > 0) continue;

      await pool.query(
        `INSERT INTO higiene_saneamiento (
          id, encuesta_id,
          participa_riesgos_vectores, numero_vectores,
          participa_espacios_saludables, numero_espacios_saludables,
          participa_lavado_manos, numero_lavado_manos,
          participa_agua_segura, numero_agua_segura
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
        )`,
        [
          id, encuesta_id,
          participa_riesgos_vectores, numero_vectores,
          participa_espacios_saludables, numero_espacios_saludables,
          participa_lavado_manos, numero_lavado_manos,
          participa_agua_segura, numero_agua_segura
        ]
      );

      insertados++;
    }

    res.json({ mensaje: `✅ ${insertados} registros de higiene y saneamiento sincronizados correctamente` });
  } catch (err) {
    console.error("❌ Error en POST /higiene_saneamiento/sincronizar:", err.message);
    res.status(500).json({ error: "Error al sincronizar registros de higiene y saneamiento" });
  }
});

// ✅ Exportar el router
module.exports = router;
