const jwt = require("jsonwebtoken");

const SECRET_KEY = process.env.JWT_SECRET; // Se define en el archivo .env

// Middleware para verificar el token de autenticación
const verificarToken = (req, res, next) => {
    const token = req.header("Authorization");

    if (!token) {
        return res.status(403).json({ error: "Acceso denegado. No hay token" });
    }

    try {
        // Eliminar el prefijo "Bearer " y limpiar espacios en blanco
        const tokenLimpio = token.replace("Bearer ", "").trim();

        // Verificar y decodificar el token
        const decoded = jwt.verify(tokenLimpio, SECRET_KEY);

        // Validar que contenga `usuario_id`, `cedula` y `rol`
        if (!decoded.usuario_id || !decoded.cedula || !decoded.rol) {
            console.error("❌ Token inválido: No contiene usuario_id, cédula o rol");
            return res.status(403).json({ error: "Acceso denegado. Token inválido (sin usuario_id, cédula o rol)" });
        }

        // Verificar que el token no haya expirado
        const ahora = Math.floor(Date.now() / 1000);
        if (decoded.exp < ahora) {
            console.error("❌ Token expirado:", decoded.exp, "Actual:", ahora);
            return res.status(401).json({ error: "Token expirado" });
        }

        // ✅ Guardamos la información del usuario en `req.usuario`
        req.usuario = {
            usuario_id: decoded.usuario_id, // ✅ UUID del usuario
            cedula: decoded.cedula,
            rol: decoded.rol,
        };

        next();
    } catch (err) {
        console.error("❌ Error verificando token:", err.message);
        return res.status(401).json({ error: "Token inválido o expirado" });
    }
};

// Middleware para verificar permisos por nombre de rol
const verificarRol = (rolesPermitidos) => {
    return (req, res, next) => {

        if (!req.usuario || !req.usuario.rol) {
            return res.status(403).json({ error: "Acceso denegado. Usuario no autenticado o sin rol" });
        }

        try {
            const rolUsuario = req.usuario.rol; // Ahora verificamos por nombre de rol
            console.log(`🔍 Verificando si el rol '${rolUsuario}' tiene acceso a los roles permitidos: ${JSON.stringify(rolesPermitidos)}`);

            if (!rolesPermitidos.includes(rolUsuario)) {
                console.warn(`⚠️ Acceso denegado para el rol '${rolUsuario}'`);
                return res.status(403).json({ error: "Acceso denegado. No tienes permisos para esta acción." });
            }

            console.log("✅ Permiso concedido");
            next();
        } catch (error) {
            console.error("❌ Error verificando permisos:", error.message);
            res.status(500).json({ error: "Error en el servidor al verificar permisos." });
        }
    };
};

module.exports = { verificarToken, verificarRol };
