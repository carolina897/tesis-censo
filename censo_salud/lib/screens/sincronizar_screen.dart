import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:censo_salud/config/base_url.dart';
import '../dashboard_page.dart';
import '../database/db_helper.dart';
import '../database/estudiante_db.dart';
import '../database/encuesta_db.dart';
import '../database/alimentacion_db.dart';
import '../database/vacunacion_db.dart';
import '../database/registro_campania_db.dart';
import '../database/tamizaje_visual_db.dart';
import '../database/salud_oral_db.dart';
import '../database/salud_mental_db.dart';
import '../database/higiene_db.dart';
import '../services/session_manager.dart';

class SincronizarScreen extends StatefulWidget {
  const SincronizarScreen({super.key});

  @override
  State<SincronizarScreen> createState() => _SincronizarScreenState();
}

class _SincronizarScreenState extends State<SincronizarScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _sincronizarTodo(context);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey[100],
      appBar: AppBar(
        title: const Text("Sincronizar información"),
        backgroundColor: Colors.blue.shade600,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: CircularProgressIndicator(),
      ),
    );
  }

  Future<void> _sincronizarTodo(BuildContext context) async {
    Map<String, String> resultados = {};

    try {
      await _sincronizarModulo(context, "Unidades educativas", _sincronizarUnidadesEducativas, resultados);
      await _sincronizarModulo(context, "Estudiantes", _sincronizarEstudiantes, resultados);
      await _sincronizarModulo(context, "Encuestas", _sincronizarEncuestas, resultados);
      await _sincronizarModulo(context, "Alimentación y nutrición", _sincronizarAlimentacion, resultados);
      await _sincronizarModulo(context, "Vacunación y campañas", _sincronizarVacunacionYCampanias, resultados);
      await _sincronizarModulo(context, "Tamizaje visual", _sincronizarTamizajeVisual, resultados);
      await _sincronizarModulo(context, "Salud oral", _sincronizarSaludOral, resultados);
      await _sincronizarModulo(context, "Salud mental", _sincronizarSaludMental, resultados);
      await _sincronizarModulo(context, "Higiene y saneamiento", _sincronizarHigiene, resultados);

      showDialog(
        context: context,
        builder: (_) => AlertDialog(
          title: const Text("Resumen de sincronización"),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: resultados.entries
                .map((entry) => Text("${entry.key}: ${entry.value}"))
                .toList(),
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(context); // Cierra el dialog
                Navigator.pushReplacement( // Redirige al Dashboard
                  context,
                  MaterialPageRoute(builder: (_) => const DashboardPage()),
                );
              },
              child: const Text("Aceptar"),
            ),
          ],
        ),
      );
    } catch (e) {
      _mensaje(context, "❌ ERROR, NO SE PUEDE SINCRONIZAR, COMUNÍQUESE CON EL ADMINISTRADOR", Colors.red);
    }
  }

  Future<void> _sincronizarModulo(
      BuildContext context,
      String nombre,
      Future<void> Function(BuildContext) funcion,
      Map<String, String> resultados,
      ) async {
    try {
      await funcion(context);
      resultados[nombre] = "✅ OK";
    } catch (e) {
      print("❌ Falló $nombre: $e");
      resultados[nombre] = "❌ Error";
    }
  }

  void _mensaje(BuildContext context, String msg, Color color) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(msg), backgroundColor: color),
    );
  }

  Future<void> _sincronizarUnidadesEducativas(BuildContext context) async {
    final session = await SessionManager.getSessionData();
    final token = session['token'];
    final unidades = await DBHelper.obtenerUnidadesNoSincronizadas();
    if (unidades.isEmpty) return;
    final response = await Dio().post(
      '$baseUrl/unidades/sincronizar',
      data: {'unidades': unidades},
      options: Options(headers: {'Authorization': 'Bearer $token'}),
    );
    if (response.statusCode == 200) {
      await DBHelper.marcarUnidadesComoSincronizadas(unidades.map((u) => u['id'].toString()).toList());
    }
  }

  Future<void> _sincronizarEstudiantes(BuildContext context) async {
    final session = await SessionManager.getSessionData();
    final token = session['token'];
    final estudiantes = await EstudianteDB.obtenerNoSincronizados();
    if (estudiantes.isEmpty) return;
    final response = await Dio().post(
      '$baseUrl/estudiantes/sincronizar',
      data: {'estudiantes': estudiantes.map((e) => e.toMap()).toList()},
      options: Options(headers: {'Authorization': 'Bearer $token'}),
    );
    if (response.statusCode == 200) {
      for (var e in estudiantes) {
        await EstudianteDB.marcarComoSincronizado(e.cedula);
      }
    }
  }

  Future<void> _sincronizarEncuestas(BuildContext context) async {
    final session = await SessionManager.getSessionData();
    final token = session['token'];
    final encuestas = await EncuestaDB.obtenerTodas();
    if (encuestas.isEmpty) return;
    final response = await Dio().post(
      '$baseUrl/encuestas/sincronizar',
      data: {'encuestas': encuestas.map((e) => e.toMap()).toList()},
      options: Options(headers: {'Authorization': 'Bearer $token'}),
    );
    if (response.statusCode == 200) {
      await EncuestaDB.eliminarTodas();
    }
  }

  Future<void> _sincronizarAlimentacion(BuildContext context) async {
    final session = await SessionManager.getSessionData();
    final token = session['token'];
    final registros = await AlimentacionDB.obtenerTodos();
    if (registros.isEmpty) return;
    final response = await Dio().post(
      '$baseUrl/alimentacion_nutricion/sincronizar',
      data: {'registros': registros.map((e) => e.toMap()).toList()},
      options: Options(headers: {'Authorization': 'Bearer $token'}),
    );
    if (response.statusCode == 200) {
      await AlimentacionDB.eliminarTodos();
    }
  }

  Future<void> _sincronizarVacunacionYCampanias(BuildContext context) async {
    final session = await SessionManager.getSessionData();
    final token = session['token'];
    final vacunaciones = await VacunacionDB.obtenerTodos();
    final campanias = await RegistroCampaniaDB.obtenerTodos();

    if (vacunaciones.isNotEmpty) {
      final respVacunas = await Dio().post(
        '$baseUrl/vacunaciones/sincronizar',
        data: {'registros': vacunaciones.map((e) => e.toMap()).toList()},
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );
      if (respVacunas.statusCode == 200) {
        await VacunacionDB.eliminarTodos();
      }
    }

    if (campanias.isNotEmpty) {
      final respCampanias = await Dio().post(
        '$baseUrl/registro_campania/sincronizar',
        data: {'registros': campanias.map((e) => e.toMap()).toList()},
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );
      if (respCampanias.statusCode == 200) {
        await RegistroCampaniaDB.eliminarTodos();
      }
    }
  }

  Future<void> _sincronizarTamizajeVisual(BuildContext context) async {
    final session = await SessionManager.getSessionData();
    final token = session['token'];
    final registros = await TamizajeVisualDB.obtenerTodos();
    if (registros.isEmpty) return;
    final response = await Dio().post(
      '$baseUrl/tamizaje_visual/sincronizar',
      data: {'registros': registros.map((e) => e.toMap()).toList()},
      options: Options(headers: {'Authorization': 'Bearer $token'}),
    );
    if (response.statusCode == 200) {
      await TamizajeVisualDB.eliminarTodos();
    }
  }

  Future<void> _sincronizarSaludOral(BuildContext context) async {
    final session = await SessionManager.getSessionData();
    final token = session['token'];
    final registros = await SaludOralDB.obtenerTodos();
    if (registros.isEmpty) return;
    final response = await Dio().post(
      '$baseUrl/salud_oral/sincronizar',
      data: {'registros': registros.map((e) => e.toMap()).toList()},
      options: Options(headers: {'Authorization': 'Bearer $token'}),
    );
    if (response.statusCode == 200) {
      await SaludOralDB.eliminarTodos();
    }
  }

  Future<void> _sincronizarSaludMental(BuildContext context) async {
    final session = await SessionManager.getSessionData();
    final token = session['token'];
    final registros = await SaludMentalDB.obtenerTodos();
    if (registros.isEmpty) return;
    final response = await Dio().post(
      '$baseUrl/salud_mental/sincronizar',
      data: {'registros': registros.map((e) => e.toMap()).toList()},
      options: Options(headers: {'Authorization': 'Bearer $token'}),
    );
    if (response.statusCode == 200) {
      await SaludMentalDB.eliminarTodos();
    }
  }

  Future<void> _sincronizarHigiene(BuildContext context) async {
    final session = await SessionManager.getSessionData();
    final token = session['token'];
    final registros = await HigieneDB.obtenerTodos();
    if (registros.isEmpty) return;
    final response = await Dio().post(
      '$baseUrl/higiene_saneamiento/sincronizar',
      data: {'registros': registros.map((e) => e.toMap()).toList()},
      options: Options(headers: {'Authorization': 'Bearer $token'}),
    );
    if (response.statusCode == 200) {
      await HigieneDB.eliminarTodos();
    }
  }
}
