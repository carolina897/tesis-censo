import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/models/estudiante_precargado_model.dart';
import 'db_helper.dart';

class EstudiantePrecargadoDB {
  static const String tableName = 'estudiantes_precargados';

  // Crear la tabla si no existe
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS $tableName (
        cedula TEXT PRIMARY KEY,
        nombres TEXT,
        apellidos TEXT,
        fecha_nacimiento TEXT,
        sexo TEXT,
        discapacidad INTEGER,
        alergias TEXT,
        tipo_alergia TEXT,
        nombre_representante TEXT,
        telefono_representante TEXT,
        comunidad_residencia TEXT,
        parentesco_representante TEXT,
        posee_seguro TEXT,
        tipo_seguro TEXT,
        grado_paralelo TEXT,
        profesor_nombre TEXT,
        profesor_cedula TEXT
      )
    ''');
  }

  // Insertar un estudiante
  static Future<int> insertarEstudiante(EstudiantePrecargadoModel estudiante) async {
    final db = await DBHelper.database;
    return await db.insert(
      tableName,
      estudiante.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  // Insertar lista completa
  static Future<void> insertarLista(List<EstudiantePrecargadoModel> lista) async {
    final db = await DBHelper.database;
    Batch batch = db.batch();
    for (var estudiante in lista) {
      batch.insert(
        tableName,
        estudiante.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace,
      );
    }
    await batch.commit(noResult: true);
  }

  // Buscar por cédula
  static Future<EstudiantePrecargadoModel?> buscarPorCedula(String cedula) async {
    final db = await DBHelper.database;
    final result = await db.query(
      tableName,
      where: 'cedula = ?',
      whereArgs: [cedula],
    );
    if (result.isNotEmpty) {
      return EstudiantePrecargadoModel.fromJson(result.first);
    }
    return null;
  }

  // Eliminar todos
  static Future<void> eliminarTodos() async {
    final db = await DBHelper.database;
    await db.delete(tableName);
  }
}
