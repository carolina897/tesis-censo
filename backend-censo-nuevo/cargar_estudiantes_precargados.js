const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const pool = require('./db.js');

const carpetaExcel = path.join(__dirname, 'excel_estudiantes');

function convertirFechaExcel(fecha) {
  if (!fecha) return null;

  if (typeof fecha === 'number') {
    const base = new Date(1899, 11, 30);
    const result = new Date(base.getTime() + fecha * 86400000);
    return result.toISOString().split('T')[0];
  }

  if (typeof fecha === 'string' && fecha.includes('/')) {
    const [dia, mes, anio] = fecha.split('/');
    return `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
  }

  try {
    return new Date(fecha).toISOString().split('T')[0];
  } catch {
    return null;
  }
}

async function cargarEstudiantesDesdeExcels() {
  try {
    const archivos = fs.readdirSync(carpetaExcel).filter(f => f.endsWith('.xlsx'));

    if (archivos.length === 0) {
      console.warn("⚠️ No se encontraron archivos Excel en la carpeta.");
      process.exit(0);
    }

    let totalInsertados = 0;

    for (const archivo of archivos) {
      const filePath = path.join(carpetaExcel, archivo);
      const workbook = xlsx.readFile(filePath, { cellText: false, cellDates: true });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const datos = xlsx.utils.sheet_to_json(worksheet, { defval: '' });

      console.log(`\n📄 Procesando archivo: ${archivo} (${datos.length} registros)`);

      let insertados = 0;

      for (const estudiante of datos) {
        const {
          cedula,
          nombres,
          apellidos,
          fecha_nacimiento,
          sexo,
          discapacidad,
          alergias,
          tipo_alergia,
          nombre_representante,
          parentesco_representante,
          telefono_representante,
          comunidad_residencia,
          profesor_nombre,
          profesor_cedula,
          posee_seguro,
          tipo_seguro,
          grado_paralelo
        } = estudiante;

        if (!cedula || !nombres || !apellidos || !fecha_nacimiento) {
          console.error("❌ Datos incompletos en fila:", estudiante);
          continue;
        }

        const result = await pool.query(
          `INSERT INTO estudiantes_precargados (
            cedula, nombres, apellidos, fecha_nacimiento, sexo,
            discapacidad, alergias, tipo_alergia, nombre_representante, parentesco_representante,
            telefono_representante, comunidad_residencia, profesor_nombre, profesor_cedula,
            posee_seguro, tipo_seguro, grado_paralelo
          )
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
          ON CONFLICT (cedula) DO NOTHING RETURNING *`,
          [
            String(cedula).trim(),
            String(nombres).trim(),
            String(apellidos).trim(),
            convertirFechaExcel(fecha_nacimiento),
            sexo ? String(sexo).trim() : null,
            discapacidad === 'SI' || discapacidad === true,
            alergias ? String(alergias).trim() : null,
            tipo_alergia ? String(tipo_alergia).trim() : null,
            nombre_representante ? String(nombre_representante).trim() : null,
            parentesco_representante ? String(parentesco_representante).trim() : null,
            telefono_representante ? String(telefono_representante).trim() : null,
            comunidad_residencia ? String(comunidad_residencia).trim() : null,
            profesor_nombre ? String(profesor_nombre).trim() : null,
            profesor_cedula ? String(profesor_cedula).trim() : null,
            posee_seguro ? String(posee_seguro).trim() : null,
            tipo_seguro ? String(tipo_seguro).trim() : null,
            grado_paralelo ? String(grado_paralelo).trim() : null
          ]
        );

        if (result.rowCount > 0) {
          insertados++;
          totalInsertados++;
        }
      }

      console.log(`✅ Insertados desde ${archivo}: ${insertados}`);
    }

    console.log(`\n🚀 Total estudiantes insertados: ${totalInsertados}`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error al cargar estudiantes:", error.message);
    process.exit(1);
  }
}

cargarEstudiantesDesdeExcels();
