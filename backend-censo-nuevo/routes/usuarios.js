const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");
const bcrypt = require("bcrypt");

// ✅ Obtener todos los usuarios
router.get("/", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT cedula, nombres, apellidos, carrera, fecha_nacimiento, genero, rol_id, area_trabajo, fecha_creacion, estado
      FROM usuarios
      ORDER BY nombres ASC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /usuarios:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener usuario por cédula
router.get("/:cedula", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { cedula } = req.params;
    const result = await pool.query(`
      SELECT cedula, nombres, apellidos, carrera, fecha_nacimiento, genero, rol_id, area_trabajo, fecha_creacion, estado
      FROM usuarios
      WHERE cedula = $1
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en GET /usuarios/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Crear nuevo usuario
router.post("/", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const {
      cedula, nombres, apellidos, carrera,
      fecha_nacimiento, genero, password,
      rol_id, area_trabajo
    } = req.body;

    if (!rol_id || rol_id.length !== 36) {
      return res.status(400).json({ error: "Rol no válido, debe ser un UUID" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(`
      INSERT INTO usuarios
        (cedula, nombres, apellidos, carrera, fecha_nacimiento, genero, password, rol_id, area_trabajo, fecha_creacion, estado)
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), 'Activo')
      RETURNING *
    `, [
      cedula, nombres, apellidos, carrera,
      fecha_nacimiento, genero, hashedPassword,
      rol_id, area_trabajo
    ]);

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /usuarios:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Actualizar usuario por cédula
router.put("/:cedula", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { cedula } = req.params;
    const {
      nombres, apellidos, carrera,
      fecha_nacimiento, genero,
      password, rol_id, area_trabajo
    } = req.body;

    if (!rol_id || rol_id.length !== 36) {
      return res.status(400).json({ error: "Rol no válido, debe ser un UUID" });
    }

    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const result = await pool.query(`
      UPDATE usuarios
      SET
        nombres = $1,
        apellidos = $2,
        carrera = $3,
        fecha_nacimiento = $4,
        genero = $5,
        password = COALESCE($6, password),
        rol_id = $7,
        area_trabajo = $8
      WHERE cedula = $9
      RETURNING *
    `, [
      nombres, apellidos, carrera,
      fecha_nacimiento, genero, hashedPassword,
      rol_id, area_trabajo, cedula
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en PUT /usuarios/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Cambiar estado del usuario (Activo / Inactivo)
router.put("/estado/:cedula", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const { cedula } = req.params;
    const { estado } = req.body;

    if (!["Activo", "Inactivo"].includes(estado)) {
      return res.status(400).json({ error: "Estado inválido. Debe ser 'Activo' o 'Inactivo'" });
    }

    const result = await pool.query(
      `UPDATE usuarios SET estado = $1 WHERE cedula = $2 RETURNING *`,
      [estado, cedula]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json({ mensaje: "Estado actualizado correctamente", usuario: result.rows[0] });
  } catch (err) {
    console.error("❌ Error al actualizar estado del usuario:", err.message);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

module.exports = router;
