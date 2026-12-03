const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");

// ✅ Función para validar UUID
const esUUIDValido = (id) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

// ✅ GET todos los registros
router.get("/", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM salud_oral ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /salud_oral:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ GET por ID
router.get("/:id", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const { id } = req.params;
    if (!esUUIDValido(id)) return res.status(400).json({ error: "ID no válido" });

    const result = await pool.query("SELECT * FROM salud_oral WHERE id = $1", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Registro no encontrado" });

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en GET /salud_oral/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ Obtener TODOS los registros de salud oral por cédula
router.get("/cedula/:cedula", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  try {
    const { cedula } = req.params;

    const result = await pool.query(`
      SELECT so.*, e.nombres, e.apellidos
      FROM salud_oral so
      JOIN encuestas enc ON enc.id = so.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      WHERE e.cedula = $1
      ORDER BY so.id DESC
    `, [cedula]);

    if (result.rows.length === 0) {
      return res.status(404).json({ mensaje: "No hay registros de salud oral para esta cédula" });
    }

    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /salud_oral/cedula/:cedula:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ POST crear nuevo registro
router.post("/", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const {
      encuesta_id,
      piezas_sanas_superior, piezas_sanas_inferior,
      piezas_cariadas_superior, piezas_cariadas_inferior,
      piezas_obturadas_superior, piezas_obturadas_inferior,
      piezas_perdidas_superior, piezas_perdidas_inferior,
      extraccion_indicada_superior, extraccion_indicada_inferior,
      placa_bacteriana, aplicacion_fluor, aplicacion_sellantes,
      fecha_placa_bacteriana, fecha_aplicacion_fluor, fecha_aplicacion_sellantes,
      observaciones, total_piezas, piezas_no_aplica
    } = req.body;

    if (!esUUIDValido(encuesta_id)) return res.status(400).json({ error: "ID de encuesta inválido" });

    const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
    if (encuestaExiste.rows.length === 0) return res.status(400).json({ error: "La encuesta no existe" });

    const result = await pool.query(
      `INSERT INTO salud_oral (
        id, encuesta_id,
        piezas_sanas_superior, piezas_sanas_inferior,
        piezas_cariadas_superior, piezas_cariadas_inferior,
        piezas_obturadas_superior, piezas_obturadas_inferior,
        piezas_perdidas_superior, piezas_perdidas_inferior,
        extraccion_indicada_superior, extraccion_indicada_inferior,
        placa_bacteriana, aplicacion_fluor, aplicacion_sellantes,
        fecha_placa_bacteriana, fecha_aplicacion_fluor, fecha_aplicacion_sellantes,
        observaciones, total_piezas, piezas_no_aplica
      ) VALUES (
        gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9,
        $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
      ) RETURNING *`,
      [
        encuesta_id,
        piezas_sanas_superior, piezas_sanas_inferior,
        piezas_cariadas_superior, piezas_cariadas_inferior,
        piezas_obturadas_superior, piezas_obturadas_inferior,
        piezas_perdidas_superior, piezas_perdidas_inferior,
        extraccion_indicada_superior, extraccion_indicada_inferior,
        placa_bacteriana, aplicacion_fluor, aplicacion_sellantes,
        fecha_placa_bacteriana, fecha_aplicacion_fluor, fecha_aplicacion_sellantes,
        observaciones, total_piezas, piezas_no_aplica
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /salud_oral:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ PUT actualizar
router.put("/:id", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      piezas_sanas_superior, piezas_sanas_inferior,
      piezas_cariadas_superior, piezas_cariadas_inferior,
      piezas_obturadas_superior, piezas_obturadas_inferior,
      piezas_perdidas_superior, piezas_perdidas_inferior,
      extraccion_indicada_superior, extraccion_indicada_inferior,
      placa_bacteriana, aplicacion_fluor, aplicacion_sellantes,
      fecha_placa_bacteriana, fecha_aplicacion_fluor, fecha_aplicacion_sellantes,
      observaciones, total_piezas, piezas_no_aplica
    } = req.body;

    if (!esUUIDValido(id)) return res.status(400).json({ error: "ID no válido" });

    const registroExiste = await pool.query("SELECT id FROM salud_oral WHERE id = $1", [id]);
    if (registroExiste.rows.length === 0) return res.status(404).json({ error: "Registro no encontrado" });

    const result = await pool.query(
      `UPDATE salud_oral SET
        piezas_sanas_superior = $1, piezas_sanas_inferior = $2,
        piezas_cariadas_superior = $3, piezas_cariadas_inferior = $4,
        piezas_obturadas_superior = $5, piezas_obturadas_inferior = $6,
        piezas_perdidas_superior = $7, piezas_perdidas_inferior = $8,
        extraccion_indicada_superior = $9, extraccion_indicada_inferior = $10,
        placa_bacteriana = $11, aplicacion_fluor = $12, aplicacion_sellantes = $13,
        fecha_placa_bacteriana = $14, fecha_aplicacion_fluor = $15, fecha_aplicacion_sellantes = $16,
        observaciones = $17, total_piezas = $18, piezas_no_aplica = $19
      WHERE id = $20 RETURNING *`,
      [
        piezas_sanas_superior, piezas_sanas_inferior,
        piezas_cariadas_superior, piezas_cariadas_inferior,
        piezas_obturadas_superior, piezas_obturadas_inferior,
        piezas_perdidas_superior, piezas_perdidas_inferior,
        extraccion_indicada_superior, extraccion_indicada_inferior,
        placa_bacteriana, aplicacion_fluor, aplicacion_sellantes,
        fecha_placa_bacteriana, fecha_aplicacion_fluor, fecha_aplicacion_sellantes,
        observaciones, total_piezas, piezas_no_aplica, id
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en PUT /salud_oral/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ DELETE eliminar
router.delete("/:id", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), async (req, res) => {
  try {
    const { id } = req.params;
    if (!esUUIDValido(id)) return res.status(400).json({ error: "ID no válido" });

    const existe = await pool.query("SELECT id FROM salud_oral WHERE id = $1", [id]);
    if (existe.rows.length === 0) return res.status(404).json({ error: "Registro no encontrado" });

    await pool.query("DELETE FROM salud_oral WHERE id = $1", [id]);
    res.json({ message: "Registro eliminado correctamente" });
  } catch (err) {
    console.error("❌ Error en DELETE /salud_oral/:id:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// ✅ POST /sincronizar con total_piezas y piezas_no_aplica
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
        piezas_sanas_superior, piezas_sanas_inferior,
        piezas_cariadas_superior, piezas_cariadas_inferior,
        piezas_obturadas_superior, piezas_obturadas_inferior,
        piezas_perdidas_superior, piezas_perdidas_inferior,
        extraccion_indicada_superior, extraccion_indicada_inferior,
        placa_bacteriana, aplicacion_fluor, aplicacion_sellantes,
        fecha_placa_bacteriana, fecha_aplicacion_fluor, fecha_aplicacion_sellantes,
        observaciones, total_piezas, piezas_no_aplica
      } = registro;

      if (!esUUIDValido(id) || !esUUIDValido(encuesta_id)) continue;

      const encuestaExiste = await pool.query("SELECT id FROM encuestas WHERE id = $1", [encuesta_id]);
      if (encuestaExiste.rows.length === 0) continue;

      const yaExiste = await pool.query("SELECT id FROM salud_oral WHERE id = $1", [id]);
      if (yaExiste.rows.length > 0) continue;

      await pool.query(
        `INSERT INTO salud_oral (
          id, encuesta_id,
          piezas_sanas_superior, piezas_sanas_inferior,
          piezas_cariadas_superior, piezas_cariadas_inferior,
          piezas_obturadas_superior, piezas_obturadas_inferior,
          piezas_perdidas_superior, piezas_perdidas_inferior,
          extraccion_indicada_superior, extraccion_indicada_inferior,
          placa_bacteriana, aplicacion_fluor, aplicacion_sellantes,
          fecha_placa_bacteriana, fecha_aplicacion_fluor, fecha_aplicacion_sellantes,
          observaciones, total_piezas, piezas_no_aplica
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21
        )`,
        [
          id, encuesta_id,
          piezas_sanas_superior, piezas_sanas_inferior,
          piezas_cariadas_superior, piezas_cariadas_inferior,
          piezas_obturadas_superior, piezas_obturadas_inferior,
          piezas_perdidas_superior, piezas_perdidas_inferior,
          extraccion_indicada_superior, extraccion_indicada_inferior,
          placa_bacteriana, aplicacion_fluor, aplicacion_sellantes,
          fecha_placa_bacteriana, fecha_aplicacion_fluor, fecha_aplicacion_sellantes,
          observaciones, total_piezas, piezas_no_aplica
        ]
      );

      insertados++;
    }

    res.json({ mensaje: `✅ ${insertados} registros de salud oral sincronizados correctamente` });
  } catch (err) {
    console.error("❌ Error en POST /salud_oral/sincronizar:", err.message);
    res.status(500).json({ error: "Error al sincronizar registros de salud oral" });
  }
});

module.exports = router;
