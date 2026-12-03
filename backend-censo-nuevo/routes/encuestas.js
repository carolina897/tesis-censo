const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// Función para validar UUIDs
const esUUIDValido = (id) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

// 🔍 Obtener todas las encuestas (Admin, Encuestador)
router.get("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT e.*, u.nombres AS usuario_nombre 
       FROM encuestas e
       JOIN usuarios u ON e.usuario_id = u.id
       ORDER BY e.fecha DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /encuestas:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// 🔍 Obtener una encuesta por ID
router.get("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID de encuesta no válido" });
    }

    const result = await pool.query(`SELECT * FROM encuestas WHERE id = $1`, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Encuesta no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en GET /encuestas/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// 🆕 Crear una nueva encuesta (Admin, Encuestador y Odontólogo)
router.post("/", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const usuario_id = req.usuario.usuario_id;
    const { cedula_estudiante, tipo_encuesta } = req.body;

    if (!esUUIDValido(usuario_id)) {
      return res.status(400).json({ error: "ID de usuario no válido" });
    }

    if (!cedula_estudiante || cedula_estudiante.length !== 10) {
      return res.status(400).json({ error: "La cédula del estudiante no es válida" });
    }

    const estudiante = await pool.query("SELECT cedula FROM estudiantes WHERE cedula = $1", [cedula_estudiante]);

    if (estudiante.rows.length === 0) {
      return res.status(400).json({ error: "El estudiante no existe" });
    }

    const result = await pool.query(
      `INSERT INTO encuestas (id, usuario_id, cedula_estudiante, fecha, tipo_encuesta) 
       VALUES (gen_random_uuid(), $1, $2, NOW(), $3) 
       RETURNING *`,
      [usuario_id, cedula_estudiante, tipo_encuesta]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /encuestas:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// 🔄 Actualizar una encuesta por ID (Solo Admin)
router.put("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo_encuesta } = req.body;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID de encuesta no válido" });
    }

    const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [id]);
    if (encuestaExiste.rows.length === 0) {
      return res.status(404).json({ error: "Encuesta no encontrada" });
    }

    const result = await pool.query(
      `UPDATE encuestas 
       SET tipo_encuesta = $1 
       WHERE id = $2 
       RETURNING *`,
      [tipo_encuesta, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en PUT /encuestas/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// 🗑️ Eliminar una encuesta por ID (Solo Admin)
router.delete("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID de encuesta no válido" });
    }

    const result = await pool.query("DELETE FROM encuestas WHERE id = $1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Encuesta no encontrada" });
    }

    res.json({ message: "Encuesta eliminada correctamente" });
  } catch (err) {
    console.error("❌ Error en DELETE /encuestas/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// 🔁 Sincronizar encuestas desde la app móvil (Admin, Encuestador y Odontólogo)
router.post("/sincronizar", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  const { encuestas } = req.body;
  console.log("📥 Encuestas recibidas para sincronizar:", encuestas);

  if (!encuestas || !Array.isArray(encuestas)) {
    return res.status(400).json({ error: "Se esperaba un arreglo de encuestas" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const encuesta of encuestas) {
      const { id, usuario_id, cedula_estudiante, fecha, tipo_encuesta } = encuesta;

      if (!id || !usuario_id || !cedula_estudiante || !fecha || !tipo_encuesta) {
        console.error("❌ Encuesta inválida:", encuesta);
        throw new Error("Datos de encuesta incompletos o inválidos.");
      }

      const estudianteExiste = await client.query(
        "SELECT cedula FROM estudiantes WHERE cedula = $1",
        [cedula_estudiante]
      );

      if (estudianteExiste.rowCount === 0) {
        console.warn(`⚠️ Estudiante con cédula ${cedula_estudiante} no existe. Se omite.`);
        continue;
      }

      await client.query(`
        INSERT INTO encuestas (id, usuario_id, cedula_estudiante, fecha, tipo_encuesta)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (id) DO NOTHING
      `, [id, usuario_id, cedula_estudiante, fecha, tipo_encuesta]);
    }

    await client.query("COMMIT");
    res.status(200).json({ mensaje: "✅ Encuestas sincronizadas exitosamente." });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("❌ Error en sincronización de encuestas:", error.message);
    res.status(500).json({ error: "Error al sincronizar encuestas" });
  } finally {
    client.release();
  }
});

module.exports = router;
