import 'dart:convert';
import 'package:flutter/services.dart' show rootBundle;

class JsonNutricionService {
  static Map<String, dynamic> _tablaIMC = {};
  static Map<String, dynamic> _tablaPeso = {};
  static Map<String, dynamic> _tablaTalla = {};

  static Future<void> cargarTablas() async {
    final imcData = await rootBundle.loadString('assets/data/tabla_imc.json');
    final pesoData = await rootBundle.loadString('assets/data/tabla_peso_edad.json');
    final tallaData = await rootBundle.loadString('assets/data/tabla_talla_edad.json');

    _tablaIMC = json.decode(imcData);
    _tablaPeso = json.decode(pesoData);
    _tablaTalla = json.decode(tallaData);
  }

  static String clasificarIMC(String sexo, int edadMeses, double imc) {
    final datos = _tablaIMC[sexo.toLowerCase().trim()]?["$edadMeses"];
    if (datos == null) return 'Clasificación no disponible';

    final sd3 = datos['SD3neg'] ?? 0;
    final sd2 = datos['SD2neg'] ?? 0;
    final sd1 = datos['SD1neg'] ?? 0;
    final sd1p = datos['SD1'] ?? 0;
    final sd2p = datos['SD2'] ?? 0;

    if (imc < sd3) return 'Delgadez severa';
    if (imc < sd2) return 'Delgadez';
    if (imc < sd1) return 'Riesgo de delgadez';
    if (imc < sd1p) return 'Normal';
    if (imc < sd2p) return 'Sobrepeso';
    return 'Obesidad';
  }

  static String clasificarPeso(String sexo, int edadMeses, double peso) {
    final datos = _tablaPeso[sexo.toLowerCase().trim()]?["$edadMeses"];
    if (datos == null) return 'Clasificación no disponible';

    final sd3 = datos['SD3neg'] ?? 0;
    final sd2 = datos['SD2neg'] ?? 0;
    final sd1 = datos['SD1neg'] ?? 0;
    final sd1p = datos['SD1'] ?? 0;
    final sd2p = datos['SD2'] ?? 0;

    if (peso < sd3) return 'Peso muy bajo';
    if (peso < sd2) return 'Bajo peso';
    if (peso < sd1) return 'Riesgo de bajo peso';
    if (peso < sd1p) return 'Peso adecuado';
    if (peso < sd2p) return 'Peso elevado';
    return 'Obesidad';
  }

  static String clasificarTalla(String sexo, int edadMeses, double tallaCm) {
    final datos = _tablaTalla[sexo.toLowerCase().trim()]?["$edadMeses"];
    if (datos == null) return 'Clasificación no disponible';

    final sd3 = datos['SD3neg'] ?? 0;
    final sd2 = datos['SD2neg'] ?? 0;
    final sd1 = datos['SD1neg'] ?? 0;
    final sd1p = datos['SD1'] ?? 0;
    final sd2p = datos['SD2'] ?? 0;

    if (tallaCm < sd3) return 'Talla muy baja';
    if (tallaCm < sd2) return 'Baja talla';
    if (tallaCm < sd1) return 'Riesgo de talla baja';
    if (tallaCm < sd1p) return 'Talla adecuada';
    if (tallaCm < sd2p) return 'Talla elevada';
    return 'Muy alta';
  }
}
