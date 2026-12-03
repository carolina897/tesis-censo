import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/models/higiene_model.dart';

class HigieneDB {
  static const String tabla = 'higiene_saneamiento';

  // 🔹 Crear la tabla local
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS $tabla (
        id TEXT PRIMARY KEY,
        encuesta_id TEXT,
        participa_riesgos_vectores INTEGER,
        numero_vectores INTEGER,
        participa_espacios_saludables INTEGER,
        numero_espacios_saludables INTEGER,
        participa_lavado_manos INTEGER,
        numero_lavado_manos INTEGER,
        participa_agua_segura INTEGER,
        numero_agua_segura INTEGER
      )
    ''');
  }

  // 🔹 Insertar registro local
  static Future<void> insertar(HigieneModel model) async {
    final db = await DBHelper.database;
    await db.insert(
      tabla,
      model.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
    print("✅ Registro de higiene y saneamiento insertado localmente: ${model.id}");
  }

  // 🔹 Obtener todos los registros
  static Future<List<HigieneModel>> obtenerTodos() async {
    final db = await DBHelper.database;
    final res = await db.query(tabla);
    return res.map((e) => HigieneModel.fromMap(e)).toList();
  }

  // 🔹 Eliminar todos los registros (por ejemplo, después de sincronizar)
  static Future<void> eliminarTodos() async {
    final db = await DBHelper.database;
    await db.delete(tabla);
    print("🗑️ Registros de higiene y saneamiento eliminados localmente");
  }
}
