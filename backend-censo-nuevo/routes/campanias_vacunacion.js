const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// ✅ GET: Obtener todas las campañas (admin, encuestador, odontólogo)
router.get("/", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM campanias_vacunacion ORDER BY created_at DESC");
        res.json(result.rows);
    } catch (err) {
        console.error("❌ Error en GET /campanias_vacunacion:", err.message);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ✅ GET: Obtener campaña por ID
router.get("/:id", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query("SELECT * FROM campanias_vacunacion WHERE id = $1", [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Campaña no encontrada" });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error("❌ Error en GET /campanias_vacunacion/:id:", err.message);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ✅ POST: Crear nueva campaña (solo admin)
router.post("/", verificarToken, verificarRol(["admin"]), async (req, res) => {
    try {
        const {
            nombre,
            vacuna,
            edad_desde_anios,
            edad_hasta_anios,
            fecha_inicio,
            fecha_fin
        } = req.body;

        const result = await pool.query(`
            INSERT INTO campanias_vacunacion 
            (id, nombre, vacuna, edad_desde_anios, edad_hasta_anios, fecha_inicio, fecha_fin, created_at)
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, NOW()) RETURNING *`,
            [nombre, vacuna, edad_desde_anios, edad_hasta_anios, fecha_inicio, fecha_fin]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("❌ Error en POST /campanias_vacunacion:", err.message);
        res.status(500).json({ error: "Error al crear campaña" });
    }
});

// ✅ PUT: Actualizar campaña (solo admin)
router.put("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
    try {
        const { id } = req.params;
        const {
            nombre,
            vacuna,
            edad_desde_anios,
            edad_hasta_anios,
            fecha_inicio,
            fecha_fin
        } = req.body;

        const result = await pool.query(`
            UPDATE campanias_vacunacion SET 
                nombre = $1,
                vacuna = $2,
                edad_desde_anios = $3,
                edad_hasta_anios = $4,
                fecha_inicio = $5,
                fecha_fin = $6
            WHERE id = $7
            RETURNING *`,
            [nombre, vacuna, edad_desde_anios, edad_hasta_anios, fecha_inicio, fecha_fin, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Campaña no encontrada" });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error("❌ Error en PUT /campanias_vacunacion/:id:", err.message);
        res.status(500).json({ error: "Error al actualizar campaña" });
    }
});

// ✅ DELETE: Eliminar campaña (solo admin)
router.delete("/:id", verificarToken, verificarRol(["admin"]), async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query("DELETE FROM campanias_vacunacion WHERE id = $1 RETURNING *", [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Campaña no encontrada" });
        }

        res.json({ message: "Campaña eliminada correctamente" });
    } catch (err) {
        console.error("❌ Error en DELETE /campanias_vacunacion/:id:", err.message);
        res.status(500).json({ error: "Error al eliminar campaña" });
    }
});

module.exports = router;
