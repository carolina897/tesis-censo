import 'package:dio/dio.dart';
import 'package:censo_salud/config/base_url.dart'; // ✅ Importar la IP centralizada
import 'package:censo_salud/models/estudiante_precargado_model.dart';
import 'package:censo_salud/database/estudiante_precargado_db.dart';
import 'package:censo_salud/services/session_manager.dart';

class EstudiantePrecargadoService {
  static Future<void> descargarYGuardarEstudiantes() async {
    try {
      final session = await SessionManager.getSessionData();
      final token = session['token'];

      if (token == null) {
        throw Exception('Token no encontrado en la sesión.');
      }

      print("📥 Solicitando estudiantes precargados desde el servidor...");

      final response = await Dio().get(
        '$baseUrl/estudiantes_precargados', // ✅ Usar IP centralizada
        options: Options(
          headers: {'Authorization': 'Bearer $token'},
        ),
      );

      if (response.statusCode == 200) {
        final List<dynamic> estudiantesJson = response.data;
        final estudiantes = estudiantesJson
            .map((json) => EstudiantePrecargadoModel.fromJson(json))
            .toList();

        await EstudiantePrecargadoDB.eliminarTodos(); // Limpiar datos anteriores
        await EstudiantePrecargadoDB.insertarLista(estudiantes);

        print('✅ Estudiantes precargados descargados y guardados exitosamente.');
      } else {
        print('❌ Error al obtener estudiantes precargados: ${response.statusCode}');
      }
    } catch (e) {
      print('❌ Error al descargar estudiantes precargados: $e');
    }
  }
}
