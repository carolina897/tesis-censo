const express = require("express");
const router = express.Router();
const pool = require("../db"); // Conexión a PostgreSQL
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// Función para validar UUIDs
const esUUIDValido = (id) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

// ✅ Obtener todos los registros
router.get("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM alimentacion_nutricion ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /alimentacion_nutricion:", err.message);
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

    const result = await pool.query("SELECT * FROM alimentacion_nutricion WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en GET /alimentacion_nutricion/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener TODOS los registros por cédula
router.get("/cedula/:cedula", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  try {
    const { cedula } = req.params;

    const result = await pool.query(`
      SELECT an.*, e.nombres, e.apellidos
      FROM alimentacion_nutricion an
      JOIN encuestas enc ON enc.id = an.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      WHERE e.cedula = $1
      ORDER BY an.id DESC
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: "No hay registros de alimentación para esta cédula" });
    }

    res.json(result.rows); // ✅ Devolver todos los registros
  } catch (err) {
    console.error("❌ Error en GET /alimentacion_nutricion/cedula/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Crear nuevo registro
router.post("/", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const {
      encuesta_id, peso, talla, imc,
      estado_imc, peso_para_edad, talla_para_edad
    } = req.body;

    if (!esUUIDValido(encuesta_id)) {
      return res.status(400).json({ error: "El ID de la encuesta no es válido" });
    }

    const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
    if (encuestaExiste.rows.length === 0) {
      return res.status(400).json({ error: "La encuesta no existe" });
    }

    const result = await pool.query(
      `INSERT INTO alimentacion_nutricion (
        id, encuesta_id, peso, talla, imc,
        estado_imc, peso_para_edad, talla_para_edad
      ) VALUES (
        gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7
      ) RETURNING *`,
      [encuesta_id, peso, talla, imc, estado_imc, peso_para_edad, talla_para_edad]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /alimentacion_nutricion:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Actualizar un registro
router.put("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      peso, talla, imc,
      estado_imc, peso_para_edad, talla_para_edad
    } = req.body;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const existe = await pool.query("SELECT id FROM alimentacion_nutricion WHERE id = $1", [id]);
    if (existe.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    const result = await pool.query(
      `UPDATE alimentacion_nutricion SET
        peso = $1,
        talla = $2,
        imc = $3,
        estado_imc = $4,
        peso_para_edad = $5,
        talla_para_edad = $6
       WHERE id = $7 RETURNING *`,
      [peso, talla, imc, estado_imc, peso_para_edad, talla_para_edad, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en PUT /alimentacion_nutricion/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Eliminar un registro
router.delete("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;

    if (!esUUIDValido(id)) {
      return res.status(400).json({ error: "ID no válido" });
    }

    const existe = await pool.query("SELECT id FROM alimentacion_nutricion WHERE id = $1", [id]);
    if (existe.rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    await pool.query("DELETE FROM alimentacion_nutricion WHERE id = $1", [id]);
    res.json({ message: "Registro eliminado correctamente" });
  } catch (err) {
    console.error("❌ Error en DELETE /alimentacion_nutricion/:id:", err.message);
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
        id, encuesta_id, peso, talla, imc,
        estado_imc, peso_para_edad, talla_para_edad
      } = registro;

      if (!esUUIDValido(id) || !esUUIDValido(encuesta_id)) {
        console.warn(`⛔ ID inválido: ${id} o ${encuesta_id}`);
        continue;
      }

      const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
      if (encuestaExiste.rows.length === 0) {
        console.warn(`❌ La encuesta ${encuesta_id} no existe (registro omitido)`);
        continue;
      }

      const yaExiste = await pool.query("SELECT id FROM alimentacion_nutricion WHERE id = $1", [id]);
      if (yaExiste.rows.length > 0) {
        console.log(`⚠️ Registro duplicado (omitido): ${id}`);
        continue;
      }

      await pool.query(
        `INSERT INTO alimentacion_nutricion (
          id, encuesta_id, peso, talla, imc,
          estado_imc, peso_para_edad, talla_para_edad
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [id, encuesta_id, peso, talla, imc, estado_imc, peso_para_edad, talla_para_edad]
      );

      insertados++;
    }

    res.json({ mensaje: `✅ ${insertados} registros de alimentación sincronizados correctamente` });
  } catch (err) {
    console.error("❌ Error en POST /alimentacion_nutricion/sincronizar:", err.message);
    res.status(500).json({ error: "Error al sincronizar registros de alimentación" });
  }
});

module.exports = router;
