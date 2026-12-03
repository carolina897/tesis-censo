const express = require("express");
const cors = require("cors");

// Importar rutas
const authRoutes = require("./routes/auth");
const encuestasRoutes = require("./routes/encuestas");
const usuariosRoutes = require("./routes/usuarios");
const estudiantesPrecargadosRoutes = require("./routes/estudiantes_precargados");
const estudiantesRoutes = require("./routes/estudiantes");
const unidadesPrecargadasRoutes = require("./routes/unidades_precargadas"); // NUEVA RUTA
const unidadesRoutes = require("./routes/unidades");
const saludMentalRoutes = require("./routes/salud_mental");
const saludOralRoutes = require("./routes/salud_oral");
const tamizajeVisualRoutes = require("./routes/tamizaje_visual");
const higieneSaneamientoRoutes = require("./routes/higiene_saneamiento");
const alimentacionNutricionRoutes = require("./routes/alimentacion_nutricion");
const campaniasVacunacionRoutes = require("./routes/campanias_vacunacion");
const vacunacionesRoutes = require("./routes/vacunaciones");
const registroCampaniaRoutes = require("./routes/registro_campania"); // << AQUÍ
const avanceEncuestasRoutes = require("./routes/avance_encuestas"); // ✅ NUEVA RUTA
const analiticaRoutes = require("./routes/analitica"); 
const analiticaEncuestadoresRoutes = require("./routes/analitica_encuestadores");
const rolesRoutes = require("./routes/roles");


// Importar middlewares
const { verificarToken, verificarRol } = require("./middlewares/authMiddleware");

const app = express();

// Middleware global
app.use(cors());
app.use(express.json());

// Verificar tipos de rutas y middlewares
console.log("Verificando tipos de rutas y middlewares:");
console.log("authRoutes:", typeof authRoutes);
console.log("usuariosRoutes:", typeof usuariosRoutes);
console.log("unidadesRoutes:", typeof unidadesRoutes);
console.log("verificarToken:", typeof verificarToken);
console.log("verificarRol:", typeof verificarRol);

// Usar rutas con nombres de roles
app.use("/auth", authRoutes);
app.use("/encuestas", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), encuestasRoutes); // Admin o Encuestador
app.use("/usuarios", verificarToken, verificarRol(["admin"]), usuariosRoutes); // Solo Admin
app.use("/estudiantes_precargados", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), estudiantesPrecargadosRoutes);
app.use("/estudiantes", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), estudiantesRoutes); // Admin, Rector o Encuestador
app.use("/unidades_precargadas", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), unidadesPrecargadasRoutes);
app.use("/unidades", verificarToken, verificarRol(["admin", "rector", "encuestador", "odontologo"]), unidadesRoutes); // Admin, Rector o Encuestador
app.use("/salud_mental", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), saludMentalRoutes); // Admin o Encuestador
app.use("/salud_oral", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), saludOralRoutes); // Admin, Encuestador o Odontólogo
app.use("/tamizaje_visual", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), tamizajeVisualRoutes); // Admin o Encuestador
app.use("/higiene_saneamiento", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), higieneSaneamientoRoutes); // Admin o Encuestador
app.use("/alimentacion_nutricion", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), alimentacionNutricionRoutes); // Admin o Encuestador
app.use("/campanias_vacunacion", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), campaniasVacunacionRoutes);
app.use("/vacunaciones", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), vacunacionesRoutes); // Nueva ruta de prueba
app.use("/registro_campania", verificarToken, verificarRol(["admin", "encuestador", "odontologo"]), registroCampaniaRoutes); // << AQUÍ
app.use("/avance-encuestas", verificarToken, verificarRol(["admin", "rector"]), avanceEncuestasRoutes);
app.use("/analitica", verificarToken, verificarRol(["admin", "rector"]), analiticaRoutes);
app.use("/analitica/encuestadores", verificarToken, verificarRol(["admin", "rector"]), analiticaEncuestadoresRoutes);
app.use("/roles", rolesRoutes); // ✅ No necesita verificar aquí porque ya está en el archivo

// Ruta de prueba
app.get("/", (req, res) => {
    res.send("¡Bienvenido al backend del censo!");
});

// Manejo de errores global
app.use((err, req, res, next) => {
    console.error("Error en el servidor:", err.message);
    res.status(500).json({ error: "Error en el servidor" });
});

// Iniciar el servidor
const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Servidor corriendo en http://0.0.0.0:${PORT}`);
});