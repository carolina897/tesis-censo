const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// Función para validar UUIDs
const esUUIDValido = (id) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

// ✅ Obtener todos los registros de vacunaciones
router.get("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM vacunacion ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /vacunaciones:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener un registro por ID
router.get("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID de vacunación no válido" });
    }

    const result = await pool.query("SELECT * FROM vacunacion WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Registro de vacunación no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en GET /vacunaciones/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener todas las vacunaciones por cédula del estudiante
router.get("/cedula/:cedula", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  try {
    const { cedula } = req.params;

    const result = await pool.query(`
      SELECT v.*, e.nombres, e.apellidos
      FROM vacunacion v
      JOIN encuestas enc ON enc.id = v.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      WHERE e.cedula = $1
      ORDER BY v.fecha_vacunacion DESC NULLS LAST
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: "No hay registros de vacunación para esta cédula" });
    }

    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /vacunacion/cedula/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});


// ✅ Crear un nuevo registro
router.post("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { encuesta_id, vacuna, fecha_vacunacion, tipo, estado, observacion } = req.body;

    if (!esUUIDValido(encuesta_id)) {
      return res.status(400).json({ error: "El ID de la encuesta no es válido" });
    }

    const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
    if (encuestaExiste.rows.length === 0) {
      return res.status(400).json({ error: "La encuesta no existe" });
    }

    const result = await pool.query(
      `INSERT INTO vacunacion (id, encuesta_id, vacuna, fecha_vacunacion, tipo, estado, observacion) 
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6) RETURNING *`,
      [encuesta_id, vacuna, fecha_vacunacion, tipo, estado, observacion]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /vacunaciones:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Actualizar parcialmente un registro de vacunación (por ejemplo solo la fecha)
router.put("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      vacuna,
      fecha_vacunacion,
      tipo,
      estado,
      observacion
    } = req.body;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID de vacunación no válido" });
    }

    // Obtener el registro actual
    const actual = await pool.query("SELECT * FROM vacunacion WHERE id = $1", [id]);
    if (actual.rows.length === 0) {
      return res.status(404).json({ error: "Registro de vacunación no encontrado" });
    }

    const previo = actual.rows[0];

    // Usar los datos existentes si no se proporcionan nuevos
    const nuevaVacuna = vacuna ?? previo.vacuna;
    const nuevaFecha = fecha_vacunacion ?? previo.fecha_vacunacion;
    const nuevoTipo = tipo ?? previo.tipo;
    const nuevoEstado = estado ?? previo.estado;
    const nuevaObservacion = observacion ?? previo.observacion;

    const result = await pool.query(
      `UPDATE vacunacion SET 
         vacuna = $1,
         fecha_vacunacion = $2,
         tipo = $3,
         estado = $4,
         observacion = $5
       WHERE id = $6 RETURNING *`,
      [nuevaVacuna, nuevaFecha, nuevoTipo, nuevoEstado, nuevaObservacion, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en PUT /vacunaciones/:id:", err.message);
    res.status(500).json({ error: "Error al actualizar el registro de vacunación" });
  }
});


// ✅ Eliminar
router.delete("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID de vacunación no válido" });
    }

    const registroExiste = await pool.query("SELECT id FROM vacunacion WHERE id = $1", [id]);
    if (registroExiste.rows.length === 0) {
      return res.status(404).json({ error: "Registro de vacunación no encontrado" });
    }

    await pool.query("DELETE FROM vacunacion WHERE id = $1", [id]);
    res.json({ message: "Registro de vacunación eliminado correctamente" });
  } catch (err) {
    console.error("❌ Error en DELETE /vacunaciones/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Sincronizar desde Flutter
router.post("/sincronizar", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const { registros } = req.body;

    if (!Array.isArray(registros) || registros.length === 0) {
      return res.status(400).json({ error: "No se enviaron registros de vacunación válidos" });
    }

    let insertados = 0;

    for (const registro of registros) {
      const { id, encuesta_id, vacuna, fecha_vacunacion, tipo, estado, observacion } = registro;

      if (!esUUIDValido(id) || !esUUIDValido(encuesta_id)) {
        console.warn(`⛔ ID inválido: ${id} o ${encuesta_id}`);
        continue;
      }

      const yaExiste = await pool.query("SELECT id FROM vacunacion WHERE id = $1", [id]);
      if (yaExiste.rows.length > 0) {
        console.log(`⚠️ Registro duplicado (omitido): ${id}`);
        continue;
      }

      const fechaFinal = fecha_vacunacion && fecha_vacunacion.trim() !== "" ? fecha_vacunacion : null;

      await pool.query(
        `INSERT INTO vacunacion (id, encuesta_id, vacuna, fecha_vacunacion, tipo, estado, observacion)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [id, encuesta_id, vacuna, fechaFinal, tipo, estado, observacion]
      );

      insertados++;
    }

    res.json({ mensaje: `✅ ${insertados} registros de vacunación sincronizados correctamente` });
  } catch (err) {
    console.error("❌ Error en POST /vacunaciones/sincronizar:", err.message);
    res.status(500).json({ error: "Error al sincronizar registros de vacunación" });
  }
});

module.exports = router;
