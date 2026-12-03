import 'package:sqflite/sqflite.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/models/alimentacion_model.dart';

class AlimentacionDB {
  static const String tabla = 'alimentacion_nutricion';

  // 🔸 Crear la tabla
  static Future<void> crearTabla(Database db) async {
    await db.execute('''
      CREATE TABLE $tabla (
        id TEXT PRIMARY KEY,
        encuesta_id TEXT,
        peso REAL,
        talla REAL,
        imc REAL,
        estado_imc TEXT,
        peso_para_edad TEXT,
        talla_para_edad TEXT
      )
    ''');
  }

  // 🔹 Insertar un nuevo registro
  static Future<void> insertar(AlimentacionModel model) async {
    final db = await DBHelper.database;
    await db.insert(
      tabla,
      model.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
    print("✅ Registro de alimentación insertado localmente: ${model.id}");
  }

  // 🔹 Obtener todos los registros
  static Future<List<AlimentacionModel>> obtenerTodos() async {
    final db = await DBHelper.database;
    final res = await db.query(tabla);
    return res.map((e) => AlimentacionModel.fromMap(e)).toList();
  }

  // 🔹 Eliminar todos los registros locales
  static Future<void> eliminarTodos() async {
    final db = await DBHelper.database;
    await db.delete(tabla);
    print("🗑️ Todos los registros de alimentación fueron eliminados localmente");
  }

  // 🔹 Actualizar un registro existente
  static Future<void> actualizar(AlimentacionModel model) async {
    final db = await DBHelper.database;
    await db.update(
      tabla,
      model.toMap(),
      where: 'id = ?',
      whereArgs: [model.id],
    );
    print("✏️ Registro de alimentación actualizado: ${model.id}");
  }
}
