import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/models/salud_mental_model.dart';

class SaludMentalDB {
  static const String tabla = 'salud_mental';

  // 🔹 Crear la tabla (estructura según la base de datos PostgreSQL)
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS $tabla (
        id TEXT PRIMARY KEY,
        encuesta_id TEXT,
        violencia_fisica_familiar INTEGER,
        violencia_fisica_escolar INTEGER,
        violencia_fisica_otro INTEGER,
        violencia_psicologica_familiar INTEGER,
        violencia_psicologica_escolar INTEGER,
        violencia_psicologica_otro INTEGER,
        violencia_sexual_familiar INTEGER,
        violencia_sexual_escolar INTEGER,
        violencia_sexual_otro INTEGER,
        alcohol_pasado INTEGER,
        alcohol_actual INTEGER,
        tabaco_pasado INTEGER,
        tabaco_actual INTEGER,
        drogas_pasado INTEGER,
        drogas_actual INTEGER,
        ansiedad_pasada INTEGER,
        ansiedad_actual INTEGER,
        depresion_pasada INTEGER,
        depresion_actual INTEGER,
        intento_suicidio_pasado INTEGER,
        intento_suicidio_actual INTEGER
      )
    ''');
  }

  // 🔹 Insertar nuevo registro
  static Future<void> insertar(SaludMentalModel model) async {
    final db = await DBHelper.database;
    await db.insert(
      tabla,
      model.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
    print("✅ Registro de salud mental insertado localmente: ${model.id}");
  }

  // 🔹 Obtener todos los registros
  static Future<List<SaludMentalModel>> obtenerTodos() async {
    final db = await DBHelper.database;
    final res = await db.query(tabla);
    return res.map((e) => SaludMentalModel.fromMap(e)).toList();
  }

  // 🔹 Eliminar todos los registros (después de sincronizar)
  static Future<void> eliminarTodos() async {
    final db = await DBHelper.database;
    await db.delete(tabla);
    print("🗑️ Registros de salud mental eliminados localmente");
  }
}
