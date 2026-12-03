const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// ✅ Obtener todos los roles (solo admin)
router.get("/", verificarToken, verificarRol(["admin"]), async (req, res) => {
  try {
    const result = await pool.query("SELECT id, nombre FROM roles ORDER BY nombre ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /roles:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

module.exports = router;
