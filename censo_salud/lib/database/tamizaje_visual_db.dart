import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/models/tamizaje_visual_model.dart';

class TamizajeVisualDB {
  static const String tabla = 'tamizaje_visual';

  // 🔹 Crear la tabla
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE $tabla (
        id TEXT PRIMARY KEY,
        encuesta_id TEXT,
        ojo_izquierdo_sin_lentes TEXT,
        ojo_derecho_sin_lentes TEXT,
        ojo_izquierdo_con_lentes TEXT,
        ojo_derecho_con_lentes TEXT,
        resultado_sin_lentes TEXT,
        resultado_con_lentes TEXT
      )
    ''');
  }

  // 🔹 Insertar nuevo registro
  static Future<void> insertar(TamizajeVisualModel model) async {
    final db = await DBHelper.database;
    await db.insert(
      tabla,
      model.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
    print("✅ Registro de tamizaje visual insertado localmente: ${model.id}");
  }

  // 🔹 Obtener todos los registros
  static Future<List<TamizajeVisualModel>> obtenerTodos() async {
    final db = await DBHelper.database;
    final res = await db.query(tabla);
    return res.map((e) => TamizajeVisualModel.fromMap(e)).toList();
  }

  // 🔹 Eliminar todos los registros (después de sincronizar)
  static Future<void> eliminarTodos() async {
    final db = await DBHelper.database;
    await db.delete(tabla);
    print("🗑️ Registros de tamizaje visual eliminados localmente");
  }
}
