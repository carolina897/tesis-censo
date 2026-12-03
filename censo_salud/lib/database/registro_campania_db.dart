import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/models/registro_campania_model.dart';

class RegistroCampaniaDB {
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS registro_campania (
        id TEXT PRIMARY KEY,
        encuesta_id TEXT,
        campania_id TEXT,
        fecha_vacunacion TEXT,
        created_at TEXT
      )
    ''');
  }

  static Future<void> insertar(RegistroCampaniaModel registro) async {
    final db = await DBHelper.database;
    await db.insert(
      'registro_campania',
      registro.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  static Future<List<RegistroCampaniaModel>> obtenerTodos() async {
    final db = await DBHelper.database;
    final maps = await db.query('registro_campania', orderBy: 'created_at DESC');
    return maps.map((map) => RegistroCampaniaModel.fromMap(map)).toList();
  }

  static Future<void> eliminarTodos() async {
    final db = await DBHelper.database;
    await db.delete('registro_campania');
  }
}
