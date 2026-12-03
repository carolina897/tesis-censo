import 'package:dio/dio.dart';
import 'package:censo_salud/config/base_url.dart'; // ✅ Importa la IP centralizada
import 'package:censo_salud/database/campania_db.dart';
import 'package:censo_salud/models/campania_model.dart';
import 'package:censo_salud/services/session_manager.dart';

class CampaniaService {
  static Future<void> descargarYGuardarCampanias() async {
    try {
      // Obtener el token guardado
      final session = await SessionManager.getSessionData();
      final token = session['token'];

      if (token == null) throw Exception("No se encontró el token");

      final dio = Dio(BaseOptions(
        baseUrl: baseUrl, // ✅ Usa la IP desde base_url.dart
        headers: {'Authorization': 'Bearer $token'},
      ));

      final response = await dio.get('/campanias_vacunacion');

      if (response.statusCode == 200 && response.data is List) {
        final data = response.data;

        // Limpiar campañas anteriores
        await CampaniaDB.eliminarTodas();

        // Insertar nuevas campañas
        for (var item in data) {
          final campania = CampaniaModel.fromMap(item);
          await CampaniaDB.insertar(campania);
        }

        print("✅ Campañas guardadas correctamente.");
      } else {
        print("❌ Error al obtener campañas: ${response.statusCode}");
      }
    } catch (e) {
      print("❌ Error al descargar campañas: $e");
    }
  }
}
