const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verificarToken, verificarRol } = require("../middlewares/authMiddleware");
// ✅ Endpoint: Analítica de nutrición con categorías 
router.get("/nutricion", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [];
    const valores = [];
    let i = 1;

    if (unidad_id) {
      condiciones.push(`e.unidad_id = $${i++}`);
      valores.push(unidad_id);
    }

    if (curso) {
      condiciones.push(`e.grado_paralelo = $${i++}`);
      valores.push(curso);
    }

    if (sexo) {
      condiciones.push(`e.sexo = $${i++}`);
      valores.push(sexo);
    }

    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta);
      i += 2;
    }

    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta);
      i += 2;
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

    const result = await pool.query(`
      SELECT an.estado_imc, an.peso_para_edad, an.talla_para_edad
      FROM alimentacion_nutricion an
      JOIN encuestas enc ON enc.id = an.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
    `, valores);

    const conteo = {
      imc: {
        "delgadez severa": 0,
        "delgadez": 0,
        "riesgo de delgadez": 0,
        "normal": 0,
        "sobrepeso": 0,
        "obesidad": 0,
      },
      peso: {
        "peso muy bajo": 0,
        "bajo peso": 0,
        "riesgo de bajo peso": 0,
        "peso adecuado": 0,
        "peso elevado": 0,
        "obesidad": 0,
      },
      talla: {
        "talla muy baja": 0,
        "baja talla": 0,
        "riesgo de talla baja": 0,
        "talla adecuada": 0,
        "talla elevada": 0,
        "muy alta": 0,
      },
    };

    const normalizar = (v) =>
      (v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

    for (let r of result.rows) {
      const imc = normalizar(r.estado_imc);
      const peso = normalizar(r.peso_para_edad);
      const talla = normalizar(r.talla_para_edad);

      if (conteo.imc.hasOwnProperty(imc)) conteo.imc[imc]++;
      if (conteo.peso.hasOwnProperty(peso)) conteo.peso[peso]++;
      if (conteo.talla.hasOwnProperty(talla)) conteo.talla[talla]++;
    }

    res.json({
      imc: conteo.imc,
      peso: conteo.peso,
      talla: conteo.talla,
      total: result.rows.length   // 🔹 agregado como en Salud Oral
    });
  } catch (error) {
    console.error("❌ Error en GET /analitica/nutricion:", error.message);
    res.status(500).json({ error: "Error al obtener analítica nutricional" });
  }
});


// ✅ HISTOGRAMA COMPARATIVO – NUTRICIÓN
router.get("/nutricion/histograma", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, periodo1, periodo2 } = req.query;

  try {
    if (!periodo1 || !periodo2) {
      return res.status(400).json({ error: "Debe enviar periodo1 y periodo2 en formato YYYY-MM" });
    }

    const condiciones = [];
    const valores = [];
    let i = 1;

    if (unidad_id) { condiciones.push(`e.unidad_id = $${i++}`); valores.push(unidad_id); }
    if (curso)     { condiciones.push(`e.grado_paralelo = $${i++}`); valores.push(curso); }
    if (sexo)      { condiciones.push(`e.sexo = $${i++}`); valores.push(sexo); }
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i+1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }

    condiciones.push(`TO_CHAR(enc.fecha, 'YYYY-MM') IN ($${i}, $${i+1})`);
    valores.push(periodo1, periodo2); i += 2;

    const where = `WHERE ${condiciones.join(" AND ")}`;

    const result = await pool.query(`
      SELECT 
        TO_CHAR(enc.fecha, 'YYYY-MM') AS periodo,
        an.estado_imc, an.peso_para_edad, an.talla_para_edad
      FROM alimentacion_nutricion an
      JOIN encuestas enc ON enc.id = an.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
    `, valores);

    const categorias = {
      imc: ["delgadez severa","delgadez","riesgo de delgadez","normal","sobrepeso","obesidad"],
      peso: ["peso muy bajo","bajo peso","riesgo de bajo peso","peso adecuado","peso elevado","obesidad"],
      talla: ["talla muy baja","baja talla","riesgo de talla baja","talla adecuada","talla elevada","muy alta"]
    };

    const salida = {
      imc: categorias.imc.map(c => ({ categoria: c, periodo1: 0, periodo2: 0 })),
      peso: categorias.peso.map(c => ({ categoria: c, periodo1: 0, periodo2: 0 })),
      talla: categorias.talla.map(c => ({ categoria: c, periodo1: 0, periodo2: 0 }))
    };

    const normalizar = (v) =>
      (v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

    for (let r of result.rows) {
      const periodo = r.periodo === periodo1 ? "periodo1" : "periodo2";
      const imc = normalizar(r.estado_imc);
      const peso = normalizar(r.peso_para_edad);
      const talla = normalizar(r.talla_para_edad);

      if (imc && salida.imc.some(f => f.categoria === imc)) {
        salida.imc.find(f => f.categoria === imc)[periodo]++;
      }
      if (peso && salida.peso.some(f => f.categoria === peso)) {
        salida.peso.find(f => f.categoria === peso)[periodo]++;
      }
      if (talla && salida.talla.some(f => f.categoria === talla)) {
        salida.talla.find(f => f.categoria === talla)[periodo]++;
      }
    }

    res.json(salida);
  } catch (error) {
    console.error("❌ Error en GET /analitica/nutricion/histograma:", error.message);
    res.status(500).json({ error: "Error al obtener histogramas de nutrición" });
  }
});


// ✅ DETALLE NUTRICIÓN – EXPORTACIÓN POR TIPO (con encuestador)
router.get("/nutricion/detalle", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta, tipo } = req.query;

  try {
    if (!["imc", "peso", "talla"].includes(tipo)) {
      return res.status(400).json({ error: "Tipo inválido. Debe ser imc, peso o talla." });
    }

    const condiciones = [];
    const valores = [];
    let i = 1;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i+1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i+1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

    const result = await pool.query(`
      SELECT 
        enc.fecha AS fecha_encuesta,
        e.apellidos, e.nombres,
        DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) AS edad,
        e.grado_paralelo, e.profesor_nombre,
        (u.nombres || ' ' || u.apellidos) AS encuestador,   -- 🔹 agregado
        an.estado_imc, an.peso_para_edad, an.talla_para_edad
      FROM alimentacion_nutricion an
      JOIN encuestas enc ON enc.id = an.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      JOIN usuarios u ON u.id = enc.usuario_id              -- 🔹 agregado
      ${where}
    `, valores);

    const normalizar = (v) =>
      (v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

    const lista = [];
    let num = 1;

    for (const r of result.rows) {
      let fuera = false;

      if (tipo === "imc" && normalizar(r.estado_imc) !== "normal") {
        fuera = true;
      }
      if (tipo === "peso" && normalizar(r.peso_para_edad) !== "peso adecuado") {
        fuera = true;
      }
      if (tipo === "talla" && normalizar(r.talla_para_edad) !== "talla adecuada") {
        fuera = true;
      }

      if (fuera) {
        lista.push({
          numero: num++,
          fecha_encuesta: r.fecha_encuesta,
          apellidos: r.apellidos,
          nombres: r.nombres,
          edad: r.edad,
          curso: r.grado_paralelo,
          profesor: r.profesor_nombre,
          encuestador: r.encuestador,   // 🔹 agregado
          estado_imc: r.estado_imc || "",
          peso_para_edad: r.peso_para_edad || "",
          talla_para_edad: r.talla_para_edad || ""
        });
      }
    }

    res.json(lista);
  } catch (error) {
    console.error("❌ Error en GET /analitica/nutricion/detalle:", error);
    res.status(500).json({ error: "Error al obtener detalle de nutrición" });
  }
});



/// 🔹 ANALÍTICA TAMIZAJE VISUAL – RESUMEN (gráfico pastel)
router.get("/tamizaje", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [];
    const valores = [];
    let i = 1;

    if (unidad_id) {
      condiciones.push(`e.unidad_id = $${i++}`);
      valores.push(unidad_id);
    }

    if (curso) {
      condiciones.push(`e.grado_paralelo = $${i++}`);
      valores.push(curso);
    }

    if (sexo) {
      condiciones.push(`e.sexo = $${i++}`);
      valores.push(sexo);
    }

    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta);
      i += 2;
    }

    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta);
      i += 2;
    }

    condiciones.push(`enc.tipo_encuesta = $${i++}`);
    valores.push("salud");

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

    const result = await pool.query(`
      SELECT tv.resultado_sin_lentes, tv.resultado_con_lentes
      FROM tamizaje_visual tv
      JOIN encuestas enc ON enc.id = tv.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
    `, valores);

    let conErrorRefraccion = 0;
    let sinErrorRefraccion = 0;

    for (const fila of result.rows) {
      const sin = (fila.resultado_sin_lentes || "").toUpperCase().trim();
      const con = (fila.resultado_con_lentes || "").toUpperCase().trim();

      if (sin === "CON ERROR DE REFRACCIÓN" || con === "CON ERROR DE REFRACCIÓN") {
        conErrorRefraccion++;
      } else if (
        (sin === "SIN ERROR DE REFRACCIÓN" || sin === "") &&
        (con === "SIN ERROR DE REFRACCIÓN" || con === "")
      ) {
        sinErrorRefraccion++;
      }
    }

    res.json({
      conErrorRefraccion,
      sinErrorRefraccion
    });
  } catch (error) {
    console.error("❌ Error en GET /analitica/tamizaje:", error.message);
    res.status(500).json({ error: "Error al obtener analítica de tamizaje visual" });
  }
});



// 🔹 ANALÍTICA TAMIZAJE VISUAL – DETALLE (para exportar a Excel, con encuestador)
router.get("/tamizaje/detalle", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [];
    const valores = [];
    let i = 1;

    if (unidad_id) {
      condiciones.push(`e.unidad_id = $${i++}`);
      valores.push(unidad_id);
    }

    if (curso) {
      condiciones.push(`e.grado_paralelo = $${i++}`);
      valores.push(curso);
    }

    if (sexo) {
      condiciones.push(`e.sexo = $${i++}`);
      valores.push(sexo);
    }

    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta);
      i += 2;
    }

    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta);
      i += 2;
    }

    condiciones.push(`enc.tipo_encuesta = $${i++}`);
    valores.push("salud");

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

    const result = await pool.query(`
      SELECT 
        enc.fecha,
        e.apellidos,
        e.nombres,
        DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) AS edad,
        e.grado_paralelo,
        e.profesor_nombre,
        (u.nombres || ' ' || u.apellidos) AS encuestador,   -- 🔹 agregado
        tv.ojo_derecho_sin_lentes,
        tv.ojo_izquierdo_sin_lentes,
        tv.ojo_derecho_con_lentes,
        tv.ojo_izquierdo_con_lentes,
        tv.resultado_sin_lentes,
        tv.resultado_con_lentes
      FROM tamizaje_visual tv
      JOIN encuestas enc ON enc.id = tv.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      JOIN usuarios u ON u.id = enc.usuario_id              -- 🔹 agregado
      ${where}
    `, valores);

    const lista = [];
    let numero = 1;

    for (const r of result.rows) {
      const sin = (r.resultado_sin_lentes || "").toUpperCase().trim();
      const con = (r.resultado_con_lentes || "").toUpperCase().trim();

      const tieneError = sin === "CON ERROR DE REFRACCIÓN" || con === "CON ERROR DE REFRACCIÓN";

      if (tieneError) {
        lista.push({
          numero: numero++,
          fecha_encuesta: r.fecha,
          apellidos: r.apellidos,
          nombres: r.nombres,
          edad: r.edad,
          curso: r.grado_paralelo,
          profesor: r.profesor_nombre,
          encuestador: r.encuestador,   // 🔹 agregado
          od_sin_lentes: r.ojo_derecho_sin_lentes || "",
          oi_sin_lentes: r.ojo_izquierdo_sin_lentes || "",
          od_con_lentes: r.ojo_derecho_con_lentes || "",
          oi_con_lentes: r.ojo_izquierdo_con_lentes || "",
          resultado: "CON ERROR DE REFRACCIÓN"
        });
      }
    }

    res.json(lista);
  } catch (error) {
    console.error("❌ Error en GET /analitica/tamizaje/detalle:", error.message);
    res.status(500).json({ error: "Error al obtener detalles de tamizaje visual" });
  }
});



// 🔹 ANALÍTICA VACUNACIÓN – REGULAR (gráfico pastel)
router.get("/vacunacion/regular", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [`v.tipo ILIKE '%Regular%'`];
    const valores = [];
    let i = 1;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`v.fecha_vacunacion BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;
    const result = await pool.query(`
      SELECT v.estado
      FROM vacunacion v
      JOIN encuestas enc ON enc.id = v.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
    `, valores);

    let colocada = 0;
    let noColocada = 0;

    for (const r of result.rows) {
      const estado = (r.estado || "").toLowerCase().trim();
      if (estado === "colocada" || estado === "pendiente") colocada++;
      else noColocada++;
    }

    res.json({ colocada, noColocada });
  } catch (error) {
    console.error("❌ Error en GET /analitica/vacunacion/regular:", error.message);
    res.status(500).json({ error: "Error al obtener analítica de vacunación regular" });
  }
});

// 🔹 DETALLE VACUNACIÓN REGULAR (con encuestador)
router.get("/vacunacion/regular/detalle", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [`v.tipo ILIKE '%Regular%'`];
    const valores = [];
    let i = 1;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`v.fecha_vacunacion BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;
    const result = await pool.query(`
      SELECT 
        e.nombres, e.apellidos, e.cedula, e.sexo,
        e.grado_paralelo, e.unidad_id, e.profesor_nombre,
        DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) AS edad,
        (u.nombres || ' ' || u.apellidos) AS encuestador,   -- 🔹 agregado
        v.vacuna, v.estado, v.fecha_vacunacion
      FROM vacunacion v
      JOIN encuestas enc ON enc.id = v.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      JOIN usuarios u ON u.id = enc.usuario_id              -- 🔹 agregado
      ${where}
    `, valores);

    const detalle = result.rows
      .filter(r => {
        const estado = (r.estado || "").toLowerCase().trim();
        return estado === "pendiente" || estado === "no aplica";
      })
      .map((r, idx) => ({
        numero: idx + 1,
        apellidos: r.apellidos,
        nombres: r.nombres,
        cedula: r.cedula,
        sexo: r.sexo,
        edad: r.edad,
        curso: r.grado_paralelo,
        profesor: r.profesor_nombre,
        encuestador: r.encuestador,   // 🔹 agregado
        vacuna: r.vacuna,
        estado: r.estado,
        fecha: r.fecha_vacunacion,
      }));

    res.json(detalle);
  } catch (error) {
    console.error("❌ Error en GET /analitica/vacunacion/regular/detalle:", error.message);
    res.status(500).json({ error: "Error al obtener detalle de vacunación regular" });
  }
});


// 🔹 ANALÍTICA VACUNACIÓN – CAMPAÑA (gráfico pastel)
router.get("/vacunacion/campania", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [`v.tipo ILIKE '%Campaña%'`];
    const valores = [];
    let i = 1;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`v.fecha_vacunacion BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;
    const result = await pool.query(`
      SELECT v.estado
      FROM vacunacion v
      JOIN encuestas enc ON enc.id = v.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
    `, valores);

    let colocada = 0;
    let noColocada = 0;

    for (const r of result.rows) {
      const estado = (r.estado || "").toLowerCase().trim();
      if (estado === "colocada" || estado === "pendiente") colocada++;
      else noColocada++;
    }

    res.json({ colocada, noColocada });
  } catch (error) {
    console.error("❌ Error en GET /analitica/vacunacion/campania:", error.message);
    res.status(500).json({ error: "Error al obtener analítica de vacunación por campaña" });
  }
});

// 🔹 DETALLE VACUNACIÓN CAMPAÑA (con encuestador)
router.get("/vacunacion/campania/detalle", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [`v.tipo ILIKE '%Campaña%'`];
    const valores = [];
    let i = 1;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`v.fecha_vacunacion BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;
    const result = await pool.query(`
      SELECT 
        e.nombres, e.apellidos, e.cedula, e.sexo,
        e.grado_paralelo, e.unidad_id, e.profesor_nombre,
        DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) AS edad,
        (u.nombres || ' ' || u.apellidos) AS encuestador,   -- 🔹 agregado
        v.vacuna, v.estado, v.fecha_vacunacion
      FROM vacunacion v
      JOIN encuestas enc ON enc.id = v.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      JOIN usuarios u ON u.id = enc.usuario_id              -- 🔹 agregado
      ${where}
    `, valores);

    const detalle = result.rows
      .filter(r => {
        const estado = (r.estado || "").toLowerCase().trim();
        return estado === "pendiente" || estado === "no aplica";
      })
      .map((r, idx) => ({
        numero: idx + 1,
        apellidos: r.apellidos,
        nombres: r.nombres,
        cedula: r.cedula,
        sexo: r.sexo,
        edad: r.edad,
        curso: r.grado_paralelo,
        profesor: r.profesor_nombre,
        encuestador: r.encuestador,   // 🔹 agregado
        vacuna: r.vacuna,
        estado: r.estado,
        fecha: r.fecha_vacunacion,
      }));

    res.json(detalle);
  } catch (error) {
    console.error("❌ Error en GET /analitica/vacunacion/campania/detalle:", error.message);
    res.status(500).json({ error: "Error al obtener detalle de vacunación por campaña" });
  }
});


// 🔹 GRÁFICO DE BARRAS – SALUD ORAL
router.get("/salud-oral", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [`enc.tipo_encuesta = $${1}`];
    const valores = ["salud_oral"];
    let i = 2;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id); // ✅ AGREGADO
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;
    const result = await pool.query(`
      SELECT 
        so.piezas_cariadas_superior, so.piezas_cariadas_inferior,
        so.piezas_obturadas_superior, so.piezas_obturadas_inferior,
        so.piezas_perdidas_superior, so.piezas_perdidas_inferior,
        so.piezas_sanas_superior, so.piezas_sanas_inferior,
        so.placa_bacteriana, so.aplicacion_fluor, so.aplicacion_sellantes
      FROM salud_oral so
      JOIN encuestas enc ON enc.id = so.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
    `, valores);

    let morbilidad = {
      "Cariadas (Sup)": 0, "Cariadas (Inf)": 0,
      "Obturadas (Sup)": 0, "Obturadas (Inf)": 0,
      "Perdidas (Sup)": 0, "Perdidas (Inf)": 0,
      "Sanas (Sup)": 0, "Sanas (Inf)": 0,
    };

    let prevencion = {
      "Placa Bacteriana / Profilaxis": 0,
      "Necesita Flúor": 0,
      "Necesita Sellantes": 0,
    };

    let totalMorbilidad = 0;
    let totalPrevencion = 0;

    for (const r of result.rows) {
      let tieneMorbilidad = false;
      let tienePrevencion = false;

      if (r.piezas_cariadas_superior) morbilidad["Cariadas (Sup)"]++, tieneMorbilidad = true;
      if (r.piezas_cariadas_inferior) morbilidad["Cariadas (Inf)"]++, tieneMorbilidad = true;
      if (r.piezas_obturadas_superior) morbilidad["Obturadas (Sup)"]++, tieneMorbilidad = true;
      if (r.piezas_obturadas_inferior) morbilidad["Obturadas (Inf)"]++, tieneMorbilidad = true;
      if (r.piezas_perdidas_superior) morbilidad["Perdidas (Sup)"]++, tieneMorbilidad = true;
      if (r.piezas_perdidas_inferior) morbilidad["Perdidas (Inf)"]++, tieneMorbilidad = true;
      if (r.piezas_sanas_superior) morbilidad["Sanas (Sup)"]++, tieneMorbilidad = true;
      if (r.piezas_sanas_inferior) morbilidad["Sanas (Inf)"]++, tieneMorbilidad = true;

      if (r.placa_bacteriana) prevencion["Placa Bacteriana / Profilaxis"]++, tienePrevencion = true;
      if (r.aplicacion_fluor) prevencion["Necesita Flúor"]++, tienePrevencion = true;
      if (r.aplicacion_sellantes) prevencion["Necesita Sellantes"]++, tienePrevencion = true;

      if (tieneMorbilidad) totalMorbilidad++;
      if (tienePrevencion) totalPrevencion++;
    }

    res.json({
      morbilidad,
      prevencion,
      totalMorbilidad,
      totalPrevencion,
    });
  } catch (error) {
    console.error("❌ Error en GET /analitica/salud-oral:", error.message);
    res.status(500).json({ error: "Error al obtener datos de salud oral" });
  }
});

// ✅ HISTOGRAMA COMPARATIVO – SALUD ORAL (corrigido: suma piezas reales)
router.get("/salud-oral/histograma", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, periodo1, periodo2 } = req.query;

  try {
    if (!periodo1 || !periodo2) {
      return res.status(400).json({ error: "Debe enviar periodo1 y periodo2 en formato YYYY-MM" });
    }

    const condiciones = [`enc.tipo_encuesta = $${1}`];
    const valores = ["salud_oral"];
    let i = 2;

    if (unidad_id) { condiciones.push(`e.unidad_id = $${i++}`); valores.push(unidad_id); }
    if (curso)     { condiciones.push(`e.grado_paralelo = $${i++}`); valores.push(curso); }
    if (sexo)      { condiciones.push(`e.sexo = $${i++}`); valores.push(sexo); }

    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i+1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }

    // 🔹 Solo los períodos seleccionados
    condiciones.push(`TO_CHAR(enc.fecha, 'YYYY-MM') IN ($${i}, $${i+1})`);
    valores.push(periodo1, periodo2); i += 2;

    const where = `WHERE ${condiciones.join(" AND ")}`;

    const { rows } = await pool.query(`
      SELECT 
        TO_CHAR(enc.fecha, 'YYYY-MM') AS periodo,
        so.piezas_cariadas_superior,  so.piezas_cariadas_inferior,
        so.piezas_obturadas_superior, so.piezas_obturadas_inferior,
        so.piezas_perdidas_superior,  so.piezas_perdidas_inferior,
        so.piezas_sanas_superior,     so.piezas_sanas_inferior,
        so.placa_bacteriana, so.aplicacion_fluor, so.aplicacion_sellantes
      FROM salud_oral so
      JOIN encuestas enc ON enc.id = so.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
    `, valores);

    const morbilidad = [
      { categoria: "Cariadas",  periodo1: 0, periodo2: 0 },
      { categoria: "Obturadas", periodo1: 0, periodo2: 0 },
      { categoria: "Perdidas",  periodo1: 0, periodo2: 0 },
      { categoria: "Sanas",     periodo1: 0, periodo2: 0 },
    ];

    const prevencion = [
      { categoria: "Placa bacteriana / Profilaxis", periodo1: 0, periodo2: 0 },
      { categoria: "Necesita Flúor", periodo1: 0, periodo2: 0 },
      { categoria: "Necesita Sellantes", periodo1: 0, periodo2: 0 },
    ];

    for (const r of rows) {
      const pkey = r.periodo === periodo1 ? "periodo1" : "periodo2";

      // Morbilidad (sumar piezas)
      morbilidad.find(x => x.categoria === "Cariadas")[pkey]  += (r.piezas_cariadas_superior  || 0) + (r.piezas_cariadas_inferior  || 0);
      morbilidad.find(x => x.categoria === "Obturadas")[pkey] += (r.piezas_obturadas_superior || 0) + (r.piezas_obturadas_inferior || 0);
      morbilidad.find(x => x.categoria === "Perdidas")[pkey]  += (r.piezas_perdidas_superior  || 0) + (r.piezas_perdidas_inferior  || 0);
      morbilidad.find(x => x.categoria === "Sanas")[pkey]     += (r.piezas_sanas_superior     || 0) + (r.piezas_sanas_inferior     || 0);

      // Prevención (booleanos)
      if (r.placa_bacteriana) prevencion.find(x => x.categoria === "Placa bacteriana / Profilaxis")[pkey]++;
      if (r.aplicacion_fluor) prevencion.find(x => x.categoria === "Necesita Flúor")[pkey]++;
      if (r.aplicacion_sellantes) prevencion.find(x => x.categoria === "Necesita Sellantes")[pkey]++;
    }

    return res.json({ morbilidad, prevencion });
  } catch (error) {
    console.error("❌ Error en GET /analitica/salud-oral/histograma:", error.message);
    return res.status(500).json({ error: "Error al obtener histograma de salud oral" });
  }
});


// 🔹 DETALLE MORBILIDAD – SALUD ORAL (con encuestador)
router.get("/salud-oral/detalle-morbilidad", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [`enc.tipo_encuesta = $${1}`];
    const valores = ["salud_oral"];
    let i = 2;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i+1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i+1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;
    const result = await pool.query(`
      SELECT 
        enc.fecha AS fecha_encuesta,
        e.apellidos, e.nombres,
        DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) AS edad,
        e.grado_paralelo, e.profesor_nombre,
        (u.nombres || ' ' || u.apellidos) AS encuestador,   -- 🔹 agregado
        so.piezas_cariadas_superior, so.piezas_cariadas_inferior,
        so.piezas_obturadas_superior, so.piezas_obturadas_inferior,
        so.piezas_perdidas_superior, so.piezas_perdidas_inferior,
        so.piezas_sanas_superior, so.piezas_sanas_inferior,
        so.total_piezas, so.piezas_no_aplica
      FROM salud_oral so
      JOIN encuestas enc ON enc.id = so.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      JOIN usuarios u ON u.id = enc.usuario_id              -- 🔹 agregado
      ${where}
    `, valores);

    const salida = result.rows.map((r, idx) => ({
      numero: idx + 1,
      fecha_encuesta: r.fecha_encuesta,
      apellidos: r.apellidos,
      nombres: r.nombres,
      edad: r.edad,
      curso: r.grado_paralelo,
      profesor: r.profesor_nombre,
      encuestador: r.encuestador,   // 🔹 agregado
      cariadas_sup: r.piezas_cariadas_superior,
      cariadas_inf: r.piezas_cariadas_inferior,
      obturadas_sup: r.piezas_obturadas_superior,
      obturadas_inf: r.piezas_obturadas_inferior,
      perdidas_sup: r.piezas_perdidas_superior,
      perdidas_inf: r.piezas_perdidas_inferior,
      sanas_sup: r.piezas_sanas_superior,
      sanas_inf: r.piezas_sanas_inferior,
      total_piezas: r.total_piezas,
      piezas_no_aplica: r.piezas_no_aplica
    }));

    res.json(salida);
  } catch (error) {
    console.error("❌ Error en GET /analitica/salud-oral/detalle-morbilidad:", error.message);
    res.status(500).json({ error: "Error al obtener detalles de morbilidad bucal" });
  }
});


// 🔹 DETALLE PREVENCIÓN – SALUD ORAL (con encuestador)
router.get("/salud-oral/detalle-prevencion", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [`enc.tipo_encuesta = $${1}`];
    const valores = ["salud_oral"];
    let i = 2;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i+1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i+1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;
    const result = await pool.query(`
      SELECT 
        enc.fecha AS fecha_encuesta,
        e.apellidos, e.nombres,
        DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) AS edad,
        e.grado_paralelo, e.profesor_nombre,
        (u.nombres || ' ' || u.apellidos) AS encuestador,   -- 🔹 agregado
        so.placa_bacteriana, so.aplicacion_fluor, so.aplicacion_sellantes,
        so.fecha_placa_bacteriana, so.fecha_aplicacion_fluor, so.fecha_aplicacion_sellantes
      FROM salud_oral so
      JOIN encuestas enc ON enc.id = so.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      JOIN usuarios u ON u.id = enc.usuario_id              -- 🔹 agregado
      ${where}
    `, valores);

    const salida = result.rows
      .filter(r => r.placa_bacteriana || r.aplicacion_fluor || r.aplicacion_sellantes)
      .map((r, idx) => ({
        numero: idx + 1,
        fecha_encuesta: r.fecha_encuesta,
        apellidos: r.apellidos,
        nombres: r.nombres,
        edad: r.edad,
        curso: r.grado_paralelo,
        profesor: r.profesor_nombre,
        encuestador: r.encuestador,   // 🔹 agregado
        placa_bacteriana: r.placa_bacteriana ? "SÍ" : "NO",
        fecha_placa: r.placa_bacteriana ? (r.fecha_placa_bacteriana || "Sin fecha / no requiere") : "",
        fluor: r.aplicacion_fluor ? "SÍ" : "NO",
        fecha_fluor: r.aplicacion_fluor ? (r.fecha_aplicacion_fluor || "Sin fecha / no requiere") : "",
        sellantes: r.aplicacion_sellantes ? "SÍ" : "NO",
        fecha_sellantes: r.aplicacion_sellantes ? (r.fecha_aplicacion_sellantes || "Sin fecha / no requiere") : ""
      }));

    res.json(salida);
  } catch (error) {
    console.error("❌ Error en GET /analitica/salud-oral/detalle-prevencion:", error.message);
    res.status(500).json({ error: "Error al obtener detalles de prevención bucal" });
  }
});


// 🔹 ANALÍTICA SALUD MENTAL – GRÁFICO RESUMEN
router.get("/salud-mental", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [`enc.tipo_encuesta = $${1}`];
    const valores = ["salud"];
    let i = 2;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;

    const result = await pool.query(`
      SELECT sm.*
      FROM salud_mental sm
      JOIN encuestas enc ON enc.id = sm.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
    `, valores);

    let violencia = { con: 0, sin: 0 };
    let consumo = { con: 0, sin: 0 };
    let emocional = { con: 0, sin: 0 };

    for (const r of result.rows) {
      // VIOLENCIA
      const tieneViolencia = Object.entries(r).some(([k, v]) =>
        k.startsWith("violencia_") && v === true
      );
      tieneViolencia ? violencia.con++ : violencia.sin++;

      // CONSUMO
      const tieneConsumo = ["alcohol_", "tabaco_", "drogas_"].some(pref =>
        r[`${pref}pasado`] || r[`${pref}actual`]
      );
      tieneConsumo ? consumo.con++ : consumo.sin++;

      // EMOCIONAL
      const tieneEmocional = ["ansiedad_", "depresion_", "intento_suicidio_"].some(pref =>
        r[`${pref}pasada`] || r[`${pref}actual`]
      );
      tieneEmocional ? emocional.con++ : emocional.sin++;
    }

    res.json({ violencia, consumo, emocional });
  } catch (error) {
    console.error("❌ Error en GET /analitica/salud-mental:", error.message);
    res.status(500).json({ error: "Error al obtener datos de salud mental" });
  }
});
// 🔹 DETALLE SALUD MENTAL – EXPORTACIÓN (con encuestador)
router.get("/salud-mental/detalle", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta, tipo } = req.query;

  const GRUPOS = {
    violencia: [
      "violencia_fisica_familiar", "violencia_fisica_escolar", "violencia_fisica_otro",
      "violencia_psicologica_familiar", "violencia_psicologica_escolar", "violencia_psicologica_otro",
      "violencia_sexual_familiar", "violencia_sexual_escolar", "violencia_sexual_otro"
    ],
    consumo: [
      "alcohol_pasado", "alcohol_actual", "tabaco_pasado", "tabaco_actual", "drogas_pasado", "drogas_actual"
    ],
    emocional: [
      "ansiedad_pasada", "ansiedad_actual", "depresion_pasada", "depresion_actual",
      "intento_suicidio_pasado", "intento_suicidio_actual"
    ]
  };

  if (!GRUPOS[tipo]) {
    return res.status(400).json({ error: "Tipo inválido para exportar" });
  }

  try {
    const condiciones = [`enc.tipo_encuesta = $${1}`];
    const valores = ["salud"];
    let i = 2;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i+1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i+1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;

    const result = await pool.query(`
      SELECT 
        enc.fecha AS fecha_encuesta,
        e.apellidos, e.nombres,
        DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) AS edad,
        e.grado_paralelo, e.profesor_nombre,
        (u.nombres || ' ' || u.apellidos) AS encuestador,   -- 🔹 agregado
        sm.*
      FROM salud_mental sm
      JOIN encuestas enc ON enc.id = sm.encuesta_id
      JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      JOIN usuarios u ON u.id = enc.usuario_id              -- 🔹 agregado
      ${where}
    `, valores);

    const salida = [];
    let num = 1;

    for (const r of result.rows) {
      const hallazgos = GRUPOS[tipo].filter(campo => r[campo] === true);

      if (hallazgos.length > 0) {
        salida.push({
          numero: num++,
          fecha_encuesta: r.fecha_encuesta,
          apellidos: r.apellidos,
          nombres: r.nombres,
          edad: r.edad,
          curso: r.grado_paralelo,
          profesor: r.profesor_nombre,
          encuestador: r.encuestador,   // 🔹 agregado
          resultado: hallazgos.map(h => h.replace(/_/g, " ")).join(", ")
        });
      }
    }

    res.json(salida);
  } catch (error) {
    console.error("❌ Error en GET /analitica/salud-mental/detalle:", error.message);
    res.status(500).json({ error: "Error al exportar detalles de salud mental" });
  }
});


// 🔹 GRÁFICO PASTEL – HIGIENE Y SANEAMIENTO
router.get("/higiene", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [];
    const valores = [];
    let i = 1;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i + 1}`);
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

    const consulta = `
      SELECT 'riesgos_vectores' AS pregunta, h.participa_riesgos_vectores AS respuesta, COUNT(*) AS cantidad
      FROM higiene_saneamiento h
      INNER JOIN encuestas enc ON h.encuesta_id = enc.id
      INNER JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
      GROUP BY h.participa_riesgos_vectores

      UNION ALL

      SELECT 'espacios_saludables', h.participa_espacios_saludables, COUNT(*)
      FROM higiene_saneamiento h
      INNER JOIN encuestas enc ON h.encuesta_id = enc.id
      INNER JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
      GROUP BY h.participa_espacios_saludables

      UNION ALL

      SELECT 'lavado_manos', h.participa_lavado_manos, COUNT(*)
      FROM higiene_saneamiento h
      INNER JOIN encuestas enc ON h.encuesta_id = enc.id
      INNER JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
      GROUP BY h.participa_lavado_manos

      UNION ALL

      SELECT 'agua_segura', h.participa_agua_segura, COUNT(*)
      FROM higiene_saneamiento h
      INNER JOIN encuestas enc ON h.encuesta_id = enc.id
      INNER JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      ${where}
      GROUP BY h.participa_agua_segura
    `;

    const { rows } = await pool.query(consulta, valores);
    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener datos de higiene:", error);
    res.status(500).json({ error: "Error al obtener datos de higiene" });
  }
});

// 🔹 DETALLE – HIGIENE Y SANEAMIENTO (solo respuestas NO y columnas limpias, con encuestador)
router.get("/higiene/detalle", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  try {
    const condiciones = [
      `(
        h.participa_riesgos_vectores = false OR
        h.participa_espacios_saludables = false OR
        h.participa_lavado_manos = false OR
        h.participa_agua_segura = false
      )`
    ];
    const valores = [];
    let i = 1;

    if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
    if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
    if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
    if (edad_desde && edad_hasta) {
      condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
      valores.push(edad_desde, edad_hasta); i += 2;
    }
    if (fecha_desde && fecha_hasta) {
      condiciones.push(`enc.fecha BETWEEN $${i} AND $${i + 1}`); 
      valores.push(fecha_desde, fecha_hasta); i += 2;
    }

    const where = `WHERE ${condiciones.join(" AND ")}`;

    const consulta = `
      SELECT 
        TO_CHAR(enc.fecha, 'DD/MM/YYYY') AS "Fecha de Encuesta",
        e.apellidos AS "Apellidos",
        e.nombres AS "Nombres",
        e.sexo AS "Sexo",
        DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) AS "Edad",
        e.grado_paralelo AS "Curso",
        e.profesor_nombre AS "Profesor",
        (u.nombres || ' ' || u.apellidos) AS "Encuestador",   -- 🔹 agregado
        CASE WHEN h.participa_riesgos_vectores = false THEN 'NO' ELSE '' END AS "¿Participa en eliminación de riesgos de vectores?",
        CASE WHEN h.participa_espacios_saludables = false THEN 'NO' ELSE '' END AS "¿Participa en espacios saludables?",
        CASE WHEN h.participa_lavado_manos = false THEN 'NO' ELSE '' END AS "¿Participa en lavado de manos?",
        CASE WHEN h.participa_agua_segura = false THEN 'NO' ELSE '' END AS "¿Participa en consumo de agua segura?"
      FROM higiene_saneamiento h
      INNER JOIN encuestas enc ON h.encuesta_id = enc.id
      INNER JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
      INNER JOIN usuarios u ON u.id = enc.usuario_id           -- 🔹 agregado
      ${where}
      ORDER BY enc.fecha DESC
    `;

    const { rows } = await pool.query(consulta, valores);
    res.json(rows);
  } catch (error) {
    console.error("❌ Error al exportar datos de higiene:", error);
    res.status(500).json({ error: "Error al exportar datos de higiene" });
  }
});


// Sacar la media de cada uno de las preguntas de higiene

router.get("/higiene/media", verificarToken, verificarRol(["admin", "rector"]), async (req, res) => {
  const { unidad_id, curso, sexo, edad_desde, edad_hasta, fecha_desde, fecha_hasta } = req.query;

  const condiciones = [];
  const valores = [];
  let i = 1;

  if (unidad_id) condiciones.push(`e.unidad_id = $${i++}`), valores.push(unidad_id);
  if (curso) condiciones.push(`e.grado_paralelo = $${i++}`), valores.push(curso);
  if (sexo) condiciones.push(`e.sexo = $${i++}`), valores.push(sexo);
  if (edad_desde && edad_hasta) {
    condiciones.push(`DATE_PART('year', AGE(CURRENT_DATE, e.fecha_nacimiento)) BETWEEN $${i} AND $${i + 1}`);
    valores.push(edad_desde, edad_hasta); i += 2;
  }
  if (fecha_desde && fecha_hasta) {
    condiciones.push(`enc.fecha BETWEEN $${i} AND $${i + 1}`);
    valores.push(fecha_desde, fecha_hasta); i += 2;
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

  const consulta = `
    SELECT
      ROUND(AVG(h.numero_vectores), 2) AS media_vectores,
      ROUND(AVG(h.numero_espacios_saludables), 2) AS media_espacios_saludables,
      ROUND(AVG(h.numero_lavado_manos), 2) AS media_lavado_manos,
      ROUND(AVG(h.numero_agua_segura), 2) AS media_agua_segura
    FROM higiene_saneamiento h
    INNER JOIN encuestas enc ON h.encuesta_id = enc.id
    INNER JOIN estudiantes e ON e.cedula = enc.cedula_estudiante
    ${where}
  `;

  try {
    const { rows } = await pool.query(consulta, valores);
    res.json(rows[0]);
  } catch (error) {
    console.error("❌ Error al calcular medias:", error);
    res.status(500).json({ error: "Error al calcular medias" });
  }
});




module.exports = router;

