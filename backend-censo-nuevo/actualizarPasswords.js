const bcrypt = require("bcrypt");
const pool = require("./db"); // Asegúrate de que este es el archivo correcto de conexión a la base de datos

async function actualizarContraseñas() {
    try {
        // Obtener todos los usuarios con su cédula y contraseña
        const usuarios = await pool.query("SELECT cedula, password FROM usuarios");
        
        for (let usuario of usuarios.rows) {
            if (!usuario.password.startsWith("$2b$")) { // Solo actualiza si no está hasheada
                const hashedPassword = await bcrypt.hash(usuario.password, 10);
                await pool.query("UPDATE usuarios SET password = $1 WHERE cedula = $2", [hashedPassword, usuario.cedula]);
                console.log(`✅ Contraseña actualizada para el usuario con cédula ${usuario.cedula}`);
            }
        }
        console.log("🔥 Todas las contraseñas han sido encriptadas correctamente.");
    } catch (err) {
        console.error("❌ Error actualizando contraseñas:", err.message);
    }
}

// Ejecutar la función
actualizarContraseñas();
