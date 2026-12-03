const express = require("express");
const router = express.Router();
const pool = require("../db.js");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// ✅ Obtener todas las unidades
router.get("/", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nombre, direccion, tipo FROM unidades_precargadas ORDER BY nombre ASC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error en GET /unidades_precargadas:", error.message);
    res.status(500).json({ error: "Error al obtener unidades" });
  }
});

// ✅ Registrar nueva unidad (admin) - con ID opcional
router.post("/", verificarToken, verificarRol(["admin"]), async (req, res) => {
  let { id, nombre, direccion, tipo } = req.body;

  if (!nombre || !direccion || !tipo) {
    return res.status(400).json({ error: "Todos los campos son obligatorios" });
  }

  try {
    // Generar UUID si no viene
    if (!id) {
      const resultUUID = await pool.query(`SELECT gen_random_uuid() AS id`);
      id = resultUUID.rows[0].id;
    }

    const result = await pool.query(
      `INSERT INTO unidades_precargadas (id, nombre, direccion, tipo)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [id, nombre, direccion, tipo]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error en POST /unidades_precargadas:", error.message);
    res.status(500).json({ error: "Error al registrar unidad educativa" });
  }
});

// ✅ Actualizar unidad (solo admin)
router.put("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  const { id } = req.params;
  const { nombre, direccion, tipo } = req.body;

  try {
    const result = await pool.query(
      `UPDATE unidades_precargadas
       SET nombre = $1, direccion = $2, tipo = $3
       WHERE id = $4
       RETURNING *`,
      [nombre, direccion, tipo, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error en PUT /unidades_precargadas:", error.message);
    res.status(500).json({ error: "Error al actualizar unidad educativa" });
  }
});

// ✅ Eliminar unidad (solo admin)
router.delete("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(`DELETE FROM unidades_precargadas WHERE id = $1`, [id]);
    res.json({ mensaje: "Unidad eliminada correctamente" });
  } catch (error) {
    console.error("❌ Error en DELETE /unidades_precargadas:", error.message);
    res.status(500).json({ error: "Error al eliminar unidad educativa" });
  }
});

module.exports = router;
