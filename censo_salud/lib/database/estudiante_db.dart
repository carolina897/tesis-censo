import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/models/estudiante_model.dart';

class EstudianteDB {
  // Crear tabla (si aún no existe)
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS estudiantes (
        cedula TEXT PRIMARY KEY,
        unidad_id TEXT,
        unidad_nombre TEXT,
        nombres TEXT,
        apellidos TEXT,
        fecha_nacimiento TEXT,
        sexo TEXT,
        discapacidad TEXT,
        alergias TEXT,
        tipo_alergia TEXT,
        representante_nombre TEXT,
        representante_telefono TEXT,
        parentesco_representante TEXT,
        comunidad_residencia TEXT,
        posee_seguro TEXT,
        tipo_seguro TEXT,
        grado_paralelo TEXT,
        fecha_registro TEXT,
        sincronizado INTEGER,
        profesor_nombre TEXT,
        profesor_cedula TEXT
      )
    ''');
  }

  // Insertar estudiante
  static Future<void> insertarEstudiante(EstudianteModel estudiante) async {
    final db = await DBHelper.database;
    await db.insert(
      'estudiantes',
      estudiante.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  // Obtener todos los estudiantes
  static Future<List<EstudianteModel>> obtenerTodos() async {
    final db = await DBHelper.database;
    final res = await db.query('estudiantes', orderBy: 'nombres ASC');
    return res.map((e) => EstudianteModel.fromMap(e)).toList();
  }

  // Obtener estudiantes NO sincronizados
  static Future<List<EstudianteModel>> obtenerNoSincronizados() async {
    final db = await DBHelper.database;
    final res = await db.query(
      'estudiantes',
      where: 'sincronizado = ?',
      whereArgs: [0],
    );
    return res.map((e) => EstudianteModel.fromMap(e)).toList();
  }

  // Marcar estudiante como sincronizado (por cédula)
  static Future<void> marcarComoSincronizado(String cedula) async {
    final db = await DBHelper.database;
    await db.update(
      'estudiantes',
      {'sincronizado': 1},
      where: 'cedula = ?',
      whereArgs: [cedula],
    );
  }

  // Eliminar todos (opcional para pruebas)
  static Future<void> eliminarTodos() async {
    final db = await DBHelper.database;
    await db.delete('estudiantes');
  }
}
