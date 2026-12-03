import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/models/campania_model.dart';
import 'db_helper.dart';

class CampaniaDB {
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS campanias (
        id TEXT PRIMARY KEY,
        nombre TEXT,
        vacuna TEXT,
        edad_desde_anios INTEGER,
        edad_hasta_anios INTEGER,
        fecha_inicio TEXT,   -- ✅ nuevo campo
        fecha_fin TEXT,      -- ✅ nuevo campo
        created_at TEXT
      )
    ''');
  }

  static Future<void> insertar(CampaniaModel campania) async {
    final db = await DBHelper.database;
    await db.insert(
      'campanias',
      campania.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  static Future<List<CampaniaModel>> obtenerTodas() async {
    final db = await DBHelper.database;
    final maps = await db.query('campanias', orderBy: 'created_at DESC');
    return maps.map((map) => CampaniaModel.fromMap(map)).toList();
  }

  static Future<void> eliminarTodas() async {
    final db = await DBHelper.database;
    await db.delete('campanias');
  }
}
