import 'package:dio/dio.dart';
import '../config/base_url.dart';

class AuthService {
  final Dio _dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      headers: {'Content-Type': 'application/json'},
    ),
  );

  Future<Map<String, dynamic>> login(String cedula, String password) async {
    try {
      Response response = await _dio.post(
        '/auth/login/',
        data: {"cedula": cedula, "password": password},
      );

      if (response.statusCode == 200) {
        return response.data;
      } else {
        throw Exception(response.data['mensaje'] ?? 'Error desconocido');
      }
    } on DioException catch (e) {
      if (e.response != null) {
        throw Exception(e.response!.data['mensaje'] ?? 'Error en la autenticación');
      } else {
        throw Exception("Error inesperado. Verifique su conexión.");
      }
    }
  }
}
