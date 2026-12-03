const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// 🔍 Obtener todos los estudiantes
router.get("/", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.*, u.nombre AS unidad_nombre 
      FROM estudiantes e
      JOIN unidades_educativas u ON e.unidad_id = u.id
      ORDER BY e.nombres ASC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /estudiantes:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ 🔍 Filtro por unidad, curso y búsqueda (nombre/cédula) — debe ir ANTES del /:cedula
router.get("/filtro", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, grado_paralelo, busqueda } = req.query;

  if (!unidad_id) {
    return res.status(400).json({ error: "Falta el parámetro unidad_id" });
  }

  let query = `
    SELECT e.cedula, e.nombres, e.apellidos, e.grado_paralelo, u.nombre AS unidad_nombre
    FROM estudiantes e
    JOIN unidades_educativas u ON e.unidad_id = u.id
    WHERE e.unidad_id = $1
  `;

  const params = [unidad_id];
  let index = 2;

  if (grado_paralelo) {
    query += ` AND e.grado_paralelo ILIKE $${index}`;
    params.push(grado_paralelo);
    index++;
  }

  if (busqueda) {
    query += ` AND (
      e.cedula ILIKE $${index} OR
      e.nombres ILIKE $${index} OR
      e.apellidos ILIKE $${index}
    )`;
    params.push(`%${busqueda}%`);
  }

  query += ` ORDER BY e.apellidos ASC, e.nombres ASC`;

  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /estudiantes/filtro:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// 🔍 Obtener un estudiante por CÉDULA
router.get("/:cedula", verificarToken, async (req, res) => {
  try {
    const { cedula } = req.params;
    const result = await pool.query(`
      SELECT e.*, u.nombre AS unidad_nombre 
      FROM estudiantes e
      JOIN unidades_educativas u ON e.unidad_id = u.id
      WHERE e.cedula = $1
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Estudiante no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en GET /estudiantes/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});



// 🆕 Crear nuevo estudiante
router.post("/", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const {
      unidad_id, nombres, apellidos, cedula, fecha_nacimiento, sexo,
      discapacidad, alergias, tipo_alergia, representante_nombre, representante_telefono,
      comunidad_residencia, fecha_registro, profesor_nombre, profesor_cedula,
      parentesco_representante, posee_seguro, tipo_seguro, grado_paralelo
    } = req.body;

    const cedulaExistente = await pool.query("SELECT * FROM estudiantes WHERE cedula = $1", [cedula]);
    if (cedulaExistente.rows.length > 0) {
      return res.status(400).json({ error: "La cédula ya está registrada" });
    }

    const result = await pool.query(`
      INSERT INTO estudiantes (
        unidad_id, nombres, apellidos, cedula, fecha_nacimiento, sexo,
        discapacidad, alergias, tipo_alergia,
        representante_nombre, representante_telefono, parentesco_representante,
        comunidad_residencia, posee_seguro, tipo_seguro, grado_paralelo,
        fecha_registro, profesor_nombre, profesor_cedula
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9,
        $10, $11, $12,
        $13, $14, $15, $16,
        NOW(), $17, $18
      ) RETURNING *
    `, [
      unidad_id, nombres, apellidos, cedula, fecha_nacimiento, sexo,
      discapacidad, alergias, tipo_alergia,
      representante_nombre, representante_telefono, parentesco_representante,
      comunidad_residencia, posee_seguro, tipo_seguro, grado_paralelo,
      profesor_nombre, profesor_cedula
    ]);

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /estudiantes:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// 🔁 Sincronizar estudiantes
router.post("/sincronizar", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  const { estudiantes } = req.body;

  if (!estudiantes || !Array.isArray(estudiantes)) {
    return res.status(400).json({ error: "Formato inválido: se esperaba una lista de estudiantes" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const estudiante of estudiantes) {
      const {
        unidad_id, nombres, apellidos, cedula, fecha_nacimiento, sexo,
        discapacidad, alergias, tipo_alergia,
        representante_nombre, representante_telefono, parentesco_representante,
        comunidad_residencia, fecha_registro, profesor_nombre, profesor_cedula,
        posee_seguro, tipo_seguro, grado_paralelo
      } = estudiante;

      if (!unidad_id || unidad_id.length !== 36 || !cedula || !nombres || !apellidos || !fecha_nacimiento || !sexo || !representante_nombre || !representante_telefono || !comunidad_residencia) {
        throw new Error("Campos incompletos o inválidos en estudiante.");
      }

      await client.query(`
        INSERT INTO estudiantes (
          unidad_id, nombres, apellidos, cedula, fecha_nacimiento, sexo,
          discapacidad, alergias, tipo_alergia,
          representante_nombre, representante_telefono, parentesco_representante,
          comunidad_residencia, posee_seguro, tipo_seguro, grado_paralelo,
          fecha_registro, profesor_nombre, profesor_cedula
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9,
          $10, $11, $12,
          $13, $14, $15, $16,
          $17, $18, $19
        ) ON CONFLICT (cedula) DO NOTHING
      `, [
        unidad_id, nombres, apellidos, cedula, fecha_nacimiento, sexo,
        discapacidad || '', alergias || '', tipo_alergia || '',
        representante_nombre, representante_telefono, parentesco_representante || '',
        comunidad_residencia, posee_seguro || '', tipo_seguro || '', grado_paralelo || '',
        fecha_registro || new Date(), profesor_nombre, profesor_cedula
      ]);
    }

    await client.query("COMMIT");
    res.status(200).json({ mensaje: "✅ Estudiantes sincronizados exitosamente." });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("❌ Error en sincronización:", error.message);
    res.status(500).json({ error: "Error al sincronizar estudiantes" });
  } finally {
    client.release();
  }
});

// ✏️ Actualizar estudiante
router.put("/:cedula", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const { cedula } = req.params;
    const {
      unidad_id, nombres, apellidos, fecha_nacimiento, sexo,
      discapacidad, alergias, tipo_alergia,
      representante_nombre, representante_telefono, parentesco_representante,
      comunidad_residencia, posee_seguro, tipo_seguro, grado_paralelo,
      profesor_nombre, profesor_cedula
    } = req.body;

    const result = await pool.query(`
      UPDATE estudiantes SET 
        unidad_id = $1, nombres = $2, apellidos = $3, fecha_nacimiento = $4,
        sexo = $5, discapacidad = $6, alergias = $7, tipo_alergia = $8,
        representante_nombre = $9, representante_telefono = $10, parentesco_representante = $11,
        comunidad_residencia = $12, posee_seguro = $13, tipo_seguro = $14, grado_paralelo = $15,
        profesor_nombre = $16, profesor_cedula = $17
      WHERE cedula = $18
      RETURNING *
    `, [
      unidad_id, nombres, apellidos, fecha_nacimiento, sexo,
      discapacidad, alergias, tipo_alergia,
      representante_nombre, representante_telefono, parentesco_representante,
      comunidad_residencia, posee_seguro, tipo_seguro, grado_paralelo,
      profesor_nombre, profesor_cedula, cedula
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Estudiante no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en PUT /estudiantes/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// 🗑️ Eliminar estudiante
router.delete("/:cedula", verificarToken, verificarRol(["admin", "encuestador"]), async (req, res) => {
  try {
    const { cedula } = req.params;
    const result = await pool.query("DELETE FROM estudiantes WHERE cedula = $1 RETURNING *", [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Estudiante no encontrado" });
    }

    res.json({ message: "Estudiante eliminado correctamente" });
  } catch (err) {
    console.error("❌ Error en DELETE /estudiantes/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

module.exports = router;
