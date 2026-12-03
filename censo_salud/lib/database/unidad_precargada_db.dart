import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/models/unidad_precargada_model.dart';
import 'db_helper.dart';

class UnidadPrecargadaDB {
  static const String tableName = 'unidades_precargadas';

  // Crear la tabla si no existe
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS $tableName (
        id TEXT PRIMARY KEY,
        nombre TEXT,
        direccion TEXT,
        tipo TEXT
      )
    ''');
  }

  // Insertar una unidad precargada
  static Future<int> insertarUnidad(UnidadPrecargadaModel unidad) async {
    final db = await DBHelper.database;
    return await db.insert(
      tableName,
      unidad.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  // Insertar múltiples unidades a la vez
  static Future<void> insertarUnidades(List<UnidadPrecargadaModel> unidades) async {
    final db = await DBHelper.database;
    Batch batch = db.batch();
    for (var unidad in unidades) {
      batch.insert(
        tableName,
        unidad.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace,
      );
    }
    await batch.commit(noResult: true);
  }

  // Obtener todas las unidades precargadas
  static Future<List<UnidadPrecargadaModel>> obtenerUnidades() async {
    final db = await DBHelper.database;
    final List<Map<String, dynamic>> maps = await db.query(tableName);
    return maps.map((map) => UnidadPrecargadaModel.fromMap(map)).toList();
  }

  // Eliminar todas las unidades precargadas
  static Future<void> eliminarTodas() async {
    final db = await DBHelper.database;
    await db.delete(tableName);
  }
}
