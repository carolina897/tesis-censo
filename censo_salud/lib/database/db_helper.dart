import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import 'package:path_provider/path_provider.dart';
import 'dart:io';

// ✅ IMPORTACIONES
import 'package:censo_salud/database/campania_db.dart';
import 'package:censo_salud/database/registro_campania_db.dart';
import 'package:censo_salud/database/tamizaje_visual_db.dart';
import 'package:censo_salud/database/salud_oral_db.dart';
import 'package:censo_salud/database/salud_mental_db.dart';
import 'package:censo_salud/database/higiene_db.dart';

class DBHelper {
  static Database? _db;

  static Future<Database> get database async {
    if (_db != null) return _db!;
    _db = await initDB();
    return _db!;
  }

  static Future<Database> initDB() async {
    final documentsDirectory = await getApplicationDocumentsDirectory();
    final path = join(documentsDirectory.path, 'censo_salud.db');

    return await openDatabase(
      path,
      version: 20, // ✅ SUBIDO A VERSIÓN 20
      onCreate: _onCreate,
      onUpgrade: _onUpgrade,
    );
  }

  static Future<void> _onCreate(Database db, int version) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS unidades_educativas (
        id TEXT PRIMARY KEY,
        nombre TEXT,
        direccion TEXT,
        tipo TEXT,
        fecha_creacion TEXT,
        sincronizado INTEGER DEFAULT 0
      )
    ''');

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
        profesor_nombre TEXT,
        profesor_cedula TEXT,
        sincronizado INTEGER DEFAULT 0
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS encuestas (
        id TEXT PRIMARY KEY,
        usuario_id TEXT,
        cedula_estudiante TEXT,
        fecha TEXT,
        tipo_encuesta TEXT
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS alimentacion_nutricion (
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

    await db.execute('''
      CREATE TABLE IF NOT EXISTS vacunacion (
        id TEXT PRIMARY KEY,
        encuesta_id TEXT,
        vacuna TEXT,
        fecha_vacunacion TEXT,
        tipo TEXT,
        estado TEXT,
        observacion TEXT
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS unidades_precargadas (
        id TEXT PRIMARY KEY,
        nombre TEXT,
        direccion TEXT,
        tipo TEXT
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS estudiantes_precargados (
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

    await db.execute('''
      CREATE TABLE IF NOT EXISTS salud_oral (
        id TEXT PRIMARY KEY,
        encuesta_id TEXT,
        piezas_sanas_superior INTEGER,
        piezas_sanas_inferior INTEGER,
        piezas_cariadas_superior INTEGER,
        piezas_cariadas_inferior INTEGER,
        piezas_obturadas_superior INTEGER,
        piezas_obturadas_inferior INTEGER,
        piezas_perdidas_superior INTEGER,
        piezas_perdidas_inferior INTEGER,
        extraccion_indicada_superior TEXT,
        extraccion_indicada_inferior TEXT,
        placa_bacteriana INTEGER,
        aplicacion_fluor INTEGER,
        aplicacion_sellantes INTEGER,
        fecha_placa_bacteriana TEXT,
        fecha_aplicacion_fluor TEXT,
        fecha_aplicacion_sellantes TEXT,
        observaciones TEXT,
        total_piezas INTEGER,
        piezas_no_aplica INTEGER
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS campanias_vacunacion (
        id TEXT PRIMARY KEY,
        nombre TEXT,
        vacuna TEXT,
        edad_desde_anios INTEGER,
        edad_hasta_anios INTEGER,
        fecha_inicio TEXT,
        fecha_fin TEXT,
        created_at TEXT
      )
    ''');

    await CampaniaDB.crearTabla(db);
    await RegistroCampaniaDB.crearTabla(db);
    await TamizajeVisualDB.crearTabla(db);
    await SaludOralDB.crearTabla(db);
    await SaludMentalDB.crearTabla(db);
    await HigieneDB.crearTabla(db);
  }

  static Future<void> _onUpgrade(Database db, int oldVersion, int newVersion) async {
    if (oldVersion < 12) {
      try {
        await db.execute('ALTER TABLE salud_oral ADD COLUMN piezas_sanas INTEGER');
      } catch (_) {}
    }

    if (oldVersion < 13) {
      try {
        await db.execute('ALTER TABLE salud_oral ADD COLUMN extraccion_indicada TEXT');
      } catch (_) {}
    }

    if (oldVersion < 14) {
      try {
        await db.execute('''
          CREATE TABLE IF NOT EXISTS campanias_vacunacion (
            id TEXT PRIMARY KEY,
            nombre TEXT,
            vacuna TEXT,
            edad_desde_anios INTEGER,
            edad_hasta_anios INTEGER,
            created_at TEXT
          )
        ''');
      } catch (_) {}
    }

    if (oldVersion < 17) {
      try {
        await db.execute('ALTER TABLE vacunacion ADD COLUMN observacion TEXT');
      } catch (_) {}
    }

    if (oldVersion < 18) {
      try {
        await db.execute('ALTER TABLE encuestas RENAME COLUMN estado TO tipo_encuesta');
      } catch (_) {}
    }

    if (oldVersion < 19) {
      try {
        await db.execute("ALTER TABLE campanias_vacunacion ADD COLUMN fecha_inicio TEXT");
        await db.execute("ALTER TABLE campanias_vacunacion ADD COLUMN fecha_fin TEXT");
      } catch (_) {}
    }

    if (oldVersion < 20) {
      try {
        await db.execute("ALTER TABLE salud_oral ADD COLUMN total_piezas INTEGER");
        await db.execute("ALTER TABLE salud_oral ADD COLUMN piezas_no_aplica INTEGER");
      } catch (_) {}
    }

    await CampaniaDB.crearTabla(db);
    await RegistroCampaniaDB.crearTabla(db);
    await TamizajeVisualDB.crearTabla(db);
    await SaludOralDB.crearTabla(db);
    await SaludMentalDB.crearTabla(db);
    await HigieneDB.crearTabla(db);
  }

  static Future<void> insertarUnidad(Map<String, dynamic> unidad) async {
    final db = await database;
    String id = unidad['id']?.toString() ?? '';
    final esUUIDValido = RegExp(r'^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$');
    if (!esUUIDValido.hasMatch(id)) {
      throw Exception('El ID de la unidad no es un UUID válido. Debe provenir de una unidad precargada.');
    }

    await db.insert(
      'unidades_educativas',
      unidad,
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  static Future<List<Map<String, dynamic>>> obtenerUnidades() async {
    final db = await database;
    return await db.query('unidades_educativas', orderBy: 'nombre ASC');
  }

  static Future<void> eliminarTodo() async {
    final db = await database;
    await db.delete('unidades_educativas');
  }

  static Future<List<Map<String, dynamic>>> obtenerUnidadesNoSincronizadas() async {
    final db = await database;
    return await db.query('unidades_educativas', where: 'sincronizado = ?', whereArgs: [0]);
  }

  static Future<void> marcarUnidadesComoSincronizadas(List<String> ids) async {
    final db = await database;
    for (var id in ids) {
      await db.update('unidades_educativas', {'sincronizado': 1}, where: 'id = ?', whereArgs: [id]);
    }
  }
}
