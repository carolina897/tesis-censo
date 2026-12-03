import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/models/salud_oral_model.dart';

class SaludOralDB {
  static const String tabla = 'salud_oral';

  // 🔹 Crear la tabla con campos por maxilar y nuevos campos agregados
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS $tabla (
        id TEXT PRIMARY KEY,
        encuesta_id TEXT,
        piezas_sanas_superior INTEGER,
        piezas_sanas_inferior INTEGER,
        piezas_cariadas_superior INTEGER,
        piezas_cariadas_inferior INTEGER,
        piezas_obturadas_superior INTEGER,
        piezas_obturadas_inferior INTEGER,
        piezas_perdidas_superior INTEGER,
        piezas_perdidas_inferior INTEGER,
        extraccion_indicada_superior TEXT,
        extraccion_indicada_inferior TEXT,
        placa_bacteriana INTEGER,
        aplicacion_fluor INTEGER,
        aplicacion_sellantes INTEGER,
        fecha_placa_bacteriana TEXT,
        fecha_aplicacion_fluor TEXT,
        fecha_aplicacion_sellantes TEXT,
        observaciones TEXT,
        total_piezas INTEGER,
        piezas_no_aplica INTEGER
      )
    ''');
  }

  // 🔹 Insertar nuevo registro
  static Future<void> insertar(SaludOralModel model) async {
    final db = await DBHelper.database;
    await db.insert(
      tabla,
      model.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
    print("✅ Registro de salud oral insertado localmente: \${model.id}");
  }

  // 🔹 Obtener todos los registros
  static Future<List<SaludOralModel>> obtenerTodos() async {
    final db = await DBHelper.database;
    final res = await db.query(tabla);
    return res.map((e) => SaludOralModel.fromMap(e)).toList();
  }

  // 🔹 Eliminar todos los registros
  static Future<void> eliminarTodos() async {
    final db = await DBHelper.database;
    await db.delete(tabla);
    print("🗑️ Registros de salud oral eliminados localmente");
  }
}

