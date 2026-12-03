// cargarEstudiantesWeb.js
const xlsx = require('xlsx');
const pool = require('./db');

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

async function procesarArchivoExcel(buffer) {
  const workbook = xlsx.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const datos = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' });

  let insertados = 0;

  for (const estudiante of datos) {
    const {
      cedula, nombres, apellidos, fecha_nacimiento, sexo,
      discapacidad, alergias, tipo_alergia, nombre_representante,
      parentesco_representante, telefono_representante, comunidad_residencia,
      profesor_nombre, profesor_cedula, posee_seguro, tipo_seguro, grado_paralelo
    } = estudiante;

    if (!cedula || !nombres || !apellidos || !fecha_nacimiento) continue;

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

    if (result.rowCount > 0) insertados++;
  }

  return insertados;
}

module.exports = { procesarArchivoExcel };
