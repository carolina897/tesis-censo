const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// ✅ Función para validar UUID
const esUUIDValido = (id) => /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

// ✅ Obtener todos los registros de salud mental
router.get("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM salud_mental ORDER BY id ASC");
        res.json(result.rows);
    } catch (err) {
        console.error("❌ Error en GET /salud_mental:", err.message);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ✅ Obtener un registro de salud mental por ID
router.get("/:id", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
    try {
        const { id } = req.params;

        if (!esUUIDValido(id)) {
            return res.status(400).json({ error: "ID no válido" });
        }

        const result = await pool.query("SELECT * FROM salud_mental WHERE id = $1", [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Registro no encontrado" });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error("❌ Error en GET /salud_mental/:id:", err.message);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ✅ Obtener TODOS los registros de salud mental por cédula
router.get("/cedula/:cedula", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { cedula } = req.params;

    const result = await pool.query(`
      SELECT sm.*, e.nombres, e.apellidos
      FROM salud_mental sm
      JOIN encuestas enc ON sm.encuesta_id = enc.id
      JOIN estudiantes e ON enc.cedula_estudiante = e.cedula
      WHERE e.cedula = $1
      ORDER BY sm.id DESC
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: "No hay salud mental registrada para esta cédula" });
    }

    res.json(result.rows); // ✅ Devuelve todos los registros
  } catch (err) {
    console.error("❌ Error en GET /salud_mental/cedula/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});


// ✅ Crear un nuevo registro de salud mental
router.post("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
    try {
        const { 
            encuesta_id, violencia_fisica_familiar, violencia_fisica_escolar, violencia_fisica_otro,
            violencia_psicologica_familiar, violencia_psicologica_escolar, violencia_psicologica_otro,
            violencia_sexual_familiar, violencia_sexual_escolar, violencia_sexual_otro,
            alcohol_pasado, alcohol_actual, tabaco_pasado, tabaco_actual, drogas_pasado, drogas_actual,
            ansiedad_pasada, ansiedad_actual, depresion_pasada, depresion_actual, 
            intento_suicidio_pasado, intento_suicidio_actual 
        } = req.body;

        if (!esUUIDValido(encuesta_id)) {
            return res.status(400).json({ error: "El ID de la encuesta no es válido" });
        }

        // Verificar si la encuesta existe
        const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
        if (encuestaExiste.rows.length === 0) {
            return res.status(400).json({ error: "La encuesta no existe" });
        }

        const result = await pool.query(
            `INSERT INTO salud_mental (
                id, encuesta_id, 
                violencia_fisica_familiar, violencia_fisica_escolar, violencia_fisica_otro,
                violencia_psicologica_familiar, violencia_psicologica_escolar, violencia_psicologica_otro,
                violencia_sexual_familiar, violencia_sexual_escolar, violencia_sexual_otro,
                alcohol_pasado, alcohol_actual, tabaco_pasado, tabaco_actual, drogas_pasado, drogas_actual,
                ansiedad_pasada, ansiedad_actual, depresion_pasada, depresion_actual, 
                intento_suicidio_pasado, intento_suicidio_actual
            ) VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22) 
            RETURNING *`,
            [
                encuesta_id, violencia_fisica_familiar, violencia_fisica_escolar, violencia_fisica_otro,
                violencia_psicologica_familiar, violencia_psicologica_escolar, violencia_psicologica_otro,
                violencia_sexual_familiar, violencia_sexual_escolar, violencia_sexual_otro,
                alcohol_pasado, alcohol_actual, tabaco_pasado, tabaco_actual, drogas_pasado, drogas_actual,
                ansiedad_pasada, ansiedad_actual, depresion_pasada, depresion_actual, 
                intento_suicidio_pasado, intento_suicidio_actual
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("❌ Error en POST /salud_mental:", err.message);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ✅ Actualizar un registro de salud mental
router.put("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            violencia_fisica_familiar, violencia_fisica_escolar, violencia_fisica_otro,
            violencia_psicologica_familiar, violencia_psicologica_escolar, violencia_psicologica_otro,
            violencia_sexual_familiar, violencia_sexual_escolar, violencia_sexual_otro,
            alcohol_pasado, alcohol_actual, tabaco_pasado, tabaco_actual, drogas_pasado, drogas_actual,
            ansiedad_pasada, ansiedad_actual, depresion_pasada, depresion_actual, 
            intento_suicidio_pasado, intento_suicidio_actual 
        } = req.body;

        if (!esUUIDValido(id)) {
            return res.status(400).json({ error: "ID no válido" });
        }

        const result = await pool.query(
            `UPDATE salud_mental SET 
                violencia_fisica_familiar = $1, violencia_fisica_escolar = $2, violencia_fisica_otro = $3,
                violencia_psicologica_familiar = $4, violencia_psicologica_escolar = $5, violencia_psicologica_otro = $6,
                violencia_sexual_familiar = $7, violencia_sexual_escolar = $8, violencia_sexual_otro = $9,
                alcohol_pasado = $10, alcohol_actual = $11, tabaco_pasado = $12, tabaco_actual = $13, 
                drogas_pasado = $14, drogas_actual = $15, ansiedad_pasada = $16, ansiedad_actual = $17, 
                depresion_pasada = $18, depresion_actual = $19, intento_suicidio_pasado = $20, 
                intento_suicidio_actual = $21
            WHERE id = $22 RETURNING *`,
            [
                violencia_fisica_familiar, violencia_fisica_escolar, violencia_fisica_otro,
                violencia_psicologica_familiar, violencia_psicologica_escolar, violencia_psicologica_otro,
                violencia_sexual_familiar, violencia_sexual_escolar, violencia_sexual_otro,
                alcohol_pasado, alcohol_actual, tabaco_pasado, tabaco_actual, drogas_pasado, drogas_actual,
                ansiedad_pasada, ansiedad_actual, depresion_pasada, depresion_actual, 
                intento_suicidio_pasado, intento_suicidio_actual, id
            ]
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error("❌ Error en PUT /salud_mental/:id:", err.message);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ✅ Eliminar un registro de salud mental
router.delete("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query("DELETE FROM salud_mental WHERE id = $1", [id]);
        res.json({ message: "Registro eliminado correctamente" });
    } catch (err) {
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ✅ Sincronizar registros de salud mental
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
        violencia_fisica_familiar, violencia_fisica_escolar, violencia_fisica_otro,
        violencia_psicologica_familiar, violencia_psicologica_escolar, violencia_psicologica_otro,
        violencia_sexual_familiar, violencia_sexual_escolar, violencia_sexual_otro,
        alcohol_pasado, alcohol_actual,
        tabaco_pasado, tabaco_actual,
        drogas_pasado, drogas_actual,
        ansiedad_pasada, ansiedad_actual,
        depresion_pasada, depresion_actual,
        intento_suicidio_pasado, intento_suicidio_actual
      } = registro;

      if (!esUUIDValido(id) || !esUUIDValido(encuesta_id)) continue;

      const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
      if (encuestaExiste.rows.length === 0) continue;

      const yaExiste = await pool.query("SELECT id FROM salud_mental WHERE id = $1", [id]);
      if (yaExiste.rows.length > 0) continue;

      await pool.query(
        `INSERT INTO salud_mental (
          id, encuesta_id,
          violencia_fisica_familiar, violencia_fisica_escolar, violencia_fisica_otro,
          violencia_psicologica_familiar, violencia_psicologica_escolar, violencia_psicologica_otro,
          violencia_sexual_familiar, violencia_sexual_escolar, violencia_sexual_otro,
          alcohol_pasado, alcohol_actual,
          tabaco_pasado, tabaco_actual,
          drogas_pasado, drogas_actual,
          ansiedad_pasada, ansiedad_actual,
          depresion_pasada, depresion_actual,
          intento_suicidio_pasado, intento_suicidio_actual
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,
          $12, $13, $14, $15, $16, $17,
          $18, $19, $20, $21, $22, $23
        )`,
        [
          id, encuesta_id,
          violencia_fisica_familiar, violencia_fisica_escolar, violencia_fisica_otro,
          violencia_psicologica_familiar, violencia_psicologica_escolar, violencia_psicologica_otro,
          violencia_sexual_familiar, violencia_sexual_escolar, violencia_sexual_otro,
          alcohol_pasado, alcohol_actual,
          tabaco_pasado, tabaco_actual,
          drogas_pasado, drogas_actual,
          ansiedad_pasada, ansiedad_actual,
          depresion_pasada, depresion_actual,
          intento_suicidio_pasado, intento_suicidio_actual
        ]
      );

      insertados++;
    }

    res.json({ mensaje: `✅ ${insertados} registros de salud mental sincronizados correctamente` });
  } catch (err) {
    console.error("❌ Error en POST /salud_mental/sincronizar:", err.message);
    res.status(500).json({ error: "Error al sincronizar registros de salud mental" });
  }
});


module.exports = router;
