import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/models/encuesta_model.dart';

class EncuestaDB {
  // Insertar una nueva encuesta local
  static Future<void> insertarEncuesta(EncuestaModel encuesta) async {
    final db = await DBHelper.database;
    print("📥 Insertando encuesta: ${encuesta.toMap()}");
    await db.insert(
      'encuestas',
      encuesta.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
    print("✅ Encuesta insertada correctamente");
  }

  // Obtener todas las encuestas
  static Future<List<EncuestaModel>> obtenerTodas() async {
    final db = await DBHelper.database;
    final res = await db.query('encuestas', orderBy: 'fecha DESC');
    print("📋 Encuestas recuperadas: ${res.length}");
    return res.map((e) => EncuestaModel.fromMap(e)).toList();
  }

  // Eliminar todas las encuestas locales (opcional para pruebas)
  static Future<void> eliminarTodas() async {
    final db = await DBHelper.database;
    await db.delete('encuestas');
    print("🗑️ Todas las encuestas locales fueron eliminadas");
  }
}
