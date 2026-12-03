import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/models/vacunacion_model.dart';

class VacunacionDB {
  static const String tabla = 'vacunacion';

  // Crear la tabla (también debe estar en DBHelper.onCreate)
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE $tabla (
        id TEXT PRIMARY KEY,
        encuesta_id TEXT,
        vacuna TEXT,
        fecha_vacunacion TEXT,
        tipo TEXT,
        estado TEXT,
        observacion TEXT
      )
    ''');
  }

  // Insertar un nuevo registro
  static Future<void> insertar(VacunacionModel model) async {
    final db = await DBHelper.database;
    await db.insert(
      tabla,
      model.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
    print("✅ Registro de vacunación insertado: ${model.id}");
  }

  // Obtener todos los registros (por ejemplo, para sincronización)
  static Future<List<VacunacionModel>> obtenerTodos() async {
    final db = await DBHelper.database;
    final res = await db.query(tabla);
    print("📦 Registros de vacunación obtenidos: ${res.length}");
    return res.map((e) => VacunacionModel.fromMap(e)).toList();
  }

  // Eliminar todos los registros (después de sincronización)
  static Future<void> eliminarTodos() async {
    final db = await DBHelper.database;
    await db.delete(tabla);
    print("🗑️ Todos los registros de vacunación fueron eliminados localmente");
  }
}
