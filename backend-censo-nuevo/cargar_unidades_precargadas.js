const xlsx = require('xlsx');
const pool = require('./db.js'); // Usa tu conexión existente a PostgreSQL

async function cargarUnidadesDesdeExcel() {
    try {
        const workbook = xlsx.readFile('./unidades_precargadas.xlsx');
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const datos = xlsx.utils.sheet_to_json(worksheet);

        console.log("📋 Datos leídos del Excel:", datos);
        console.log(`📄 Se leyeron ${datos.length} registros del Excel.`);

        for (const unidad of datos) {
            const { id, nombre, direccion, tipo } = unidad;

            if (!id || !nombre || !direccion || !tipo) {
                console.error("❌ Datos incompletos en una fila:", unidad);
                continue;
            }

            await pool.query(
                `INSERT INTO unidades_precargadas (id, nombre, direccion, tipo)
                 VALUES ($1, $2, $3, $4)`,
                [id.trim(), nombre.trim(), direccion.trim(), tipo.trim()]
            );

            console.log(`✅ Unidad insertada: ${nombre}`);
        }

        console.log("🚀 Carga de unidades precargadas completada.");
        process.exit(0);
    } catch (error) {
        console.error("❌ Error cargando unidades:", error.message);
        process.exit(1);
    }
}

cargarUnidadesDesdeExcel();
