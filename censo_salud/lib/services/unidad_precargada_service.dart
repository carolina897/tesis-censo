import 'package:dio/dio.dart';
import 'package:censo_salud/config/base_url.dart'; // ✅ Importar la IP centralizada
import 'package:censo_salud/models/unidad_precargada_model.dart';
import 'package:censo_salud/database/unidad_precargada_db.dart';
import 'package:censo_salud/services/session_manager.dart';

class UnidadPrecargadaService {
  // Método para descargar unidades precargadas y guardarlas localmente
  static Future<void> descargarYGuardarUnidades() async {
    try {
      final session = await SessionManager.getSessionData();
      final token = session['token'];

      if (token == null) {
        throw Exception('Token no encontrado en la sesión.');
      }

      print("📥 Solicitando unidades precargadas desde el servidor...");

      final response = await Dio().get(
        '$baseUrl/unidades_precargadas', // ✅ Usar la IP desde base_url.dart
        options: Options(
          headers: {'Authorization': 'Bearer $token'},
        ),
      );

      if (response.statusCode == 200) {
        final List<dynamic> unidadesJson = response.data;

        final List<UnidadPrecargadaModel> unidades = unidadesJson
            .map((json) => UnidadPrecargadaModel.fromJson(json))
            .toList();

        if (unidades.isEmpty) {
          print('⚠️ No se recibieron unidades precargadas desde el backend.');
          return;
        }

        // Eliminar cualquier dato anterior
        await UnidadPrecargadaDB.eliminarTodas();

        // Insertar las nuevas unidades precargadas
        await UnidadPrecargadaDB.insertarUnidades(unidades);

        print('✅ Unidades precargadas descargadas y guardadas exitosamente.');
      } else {
        print('❌ Error al obtener unidades precargadas: ${response.statusCode}');
      }
    } catch (e) {
      print('❌ Error al descargar unidades precargadas: $e');
    }
  }
}
