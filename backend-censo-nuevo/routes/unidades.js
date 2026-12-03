const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// Función para validar si un ID es un UUID válido
const esUUIDValido = (id) => /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

// 🔍 Obtener todas las unidades educativas
router.get("/", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, nombre, direccion, tipo, fecha_creacion 
             FROM unidades_educativas
             ORDER BY nombre ASC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error("❌ Error en GET /unidades:", err.message);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ➕ Registrar nueva unidad educativa
router.post("/", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), async (req, res) => {
    try {
        const { nombre, direccion, tipo } = req.body;

        if (!nombre || !direccion || !tipo) {
            return res.status(400).json({ error: "Todos los campos son obligatorios (nombre, direccion, tipo)" });
        }

        const existe = await pool.query(
            `SELECT * FROM unidades_educativas 
             WHERE LOWER(nombre) = LOWER($1)`,
            [nombre.trim()]
        );

        if (existe.rows.length > 0) {
            return res.status(200).json({
                message: "Unidad educativa ya existe",
                unidad: existe.rows[0]
            });
        }

        const result = await pool.query(
            `INSERT INTO unidades_educativas (id, nombre, direccion, tipo, fecha_creacion) 
             VALUES (gen_random_uuid(), $1, $2, $3, NOW()) 
             RETURNING *`,
            [nombre.trim(), direccion.trim(), tipo]
        );

        res.status(201).json(result.rows[0]);

    } catch (err) {
        console.error("❌ Error en POST /unidades:", err.message);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// 🔁 Sincronizar unidades educativas (requiere login)
router.post("/sincronizar", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), async (req, res) => {
    const { unidades } = req.body;
  
    if (!unidades || !Array.isArray(unidades)) {
      return res.status(400).json({ mensaje: "Formato inválido de unidades." });
    }
  
    const client = await pool.connect();
  
    let insertadas = 0;
    let yaExistentes = 0;
  
    try {
      await client.query("BEGIN");
  
      for (const unidad of unidades) {
        const { id, nombre, direccion, tipo } = unidad;
  
        if (!id || !nombre || !direccion || !tipo) {
          console.error("❌ Unidad incompleta:", unidad);
          throw new Error("Faltan campos obligatorios en una unidad");
        }
  
        const result = await client.query(
          `INSERT INTO unidades_educativas (id, nombre, direccion, tipo, fecha_creacion)
           VALUES ($1, $2, $3, $4, NOW())
           ON CONFLICT (id) DO NOTHING
           RETURNING id`,
          [id, nombre.trim(), direccion.trim(), tipo]
        );
  
        if (result.rowCount > 0) {
          insertadas++;
        } else {
          yaExistentes++;
        }
      }
  
      await client.query("COMMIT");
  
      res.status(200).json({
        mensaje: `✅ ${insertadas} unidades sincronizadas. ${yaExistentes} ya estaban registradas.`,
      });
    } catch (error) {
      await client.query("ROLLBACK");
      console.error("❌ Error al sincronizar unidades:", error.message);
      res.status(500).json({ mensaje: "Error al sincronizar unidades." });
    } finally {
      client.release();
    }
  });
  


// 🗑️ Eliminar unidad
router.delete("/:id", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), async (req, res) => {
    try {
        const { id } = req.params;

        if (!esUUIDValido(id)) {
            return res.status(400).json({ error: "ID no es un UUID válido." });
        }

        const result = await pool.query("DELETE FROM unidades_educativas WHERE id = $1 RETURNING *", [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Unidad educativa no encontrada" });
        }

        res.json({ message: "Unidad educativa eliminada correctamente" });
    } catch (err) {
        console.error("❌ Error en DELETE /unidades/:id:", err.message);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ✅ Exportar router
module.exports = router;
