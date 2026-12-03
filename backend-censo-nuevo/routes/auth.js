const express = require("express");
const router = express.Router();
const pool = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");

const SECRET_KEY = process.env.JWT_SECRET; // Se define en el archivo .env

// 🔹 Login por CÉDULA
router.post(
  "/login",
  [
    body("cedula").notEmpty().withMessage("La cédula es obligatoria"),
    body("password").notEmpty().withMessage("La contraseña es obligatoria"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        mensaje: "Campos obligatorios incompletos",
        errores: errors.array(),
      });
    }

    const { cedula, password } = req.body;

    try {
      // 🔍 Buscar usuario por cédula
      const result = await pool.query(
        `SELECT 
           u.id AS usuario_id,
           u.nombres || ' ' || u.apellidos AS nombre_completo,
           u.cedula,
           u.password,
           u.rol_id,
           u.estado,
           r.nombre AS rol
         FROM usuarios u
         JOIN roles r ON u.rol_id = r.id
         WHERE u.cedula = $1`,
        [cedula]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({ mensaje: "Credenciales incorrectas" });
      }

      const usuario = result.rows[0];

      // ⛔ Verificar estado
      if (usuario.estado !== "Activo") {
        return res.status(403).json({ mensaje: "Usuario inactivo. Contacte al administrador." });
      }

      // 🔒 Verificar contraseña
      const validPassword = await bcrypt.compare(password, usuario.password);
      if (!validPassword) {
        return res.status(401).json({ mensaje: "Credenciales incorrectas" });
      }

      // 🔑 Generar token
      const token = jwt.sign(
        {
          usuario_id: usuario.usuario_id,
          cedula: usuario.cedula,
          rol: usuario.rol,
          rol_id: usuario.rol_id,
        },
        SECRET_KEY,
        { expiresIn: "8h" }
      );

      // ✅ Respuesta con nombre completo
      res.json({
        token,
        usuario_id: usuario.usuario_id,
        nombre: usuario.nombre_completo,
        rol: usuario.rol,
        estado: usuario.estado,
        mensaje: "Inicio de sesión exitoso",
      });
    } catch (err) {
      console.error("❌ Error en login:", err.message);
      res.status(500).json({ mensaje: "Error en el servidor" });
    }
  }
);

module.exports = router;
