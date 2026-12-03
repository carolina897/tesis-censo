import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../services/session_manager.dart';
import '../services/unidad_precargada_service.dart';
import '../services/estudiante_precargado_service.dart';
import '../services/campania_service.dart';

class AuthProvider with ChangeNotifier {
  final AuthService _authService = AuthService();
  bool _isAuthenticated = false;

  bool get isAuthenticated => _isAuthenticated;

  Future<bool> login(String cedula, String password) async {
    try {
      final response = await _authService.login(cedula, password);

      String token = response['token'];
      String userId = response['usuario_id'];
      String rol = response['rol'];

      await SessionManager.saveSession(token, userId, rol);
      await UnidadPrecargadaService.descargarYGuardarUnidades();
      await EstudiantePrecargadoService.descargarYGuardarEstudiantes();
      await CampaniaService.descargarYGuardarCampanias();

      _isAuthenticated = true;
      notifyListeners();
      return true;
    } catch (e) {
      throw Exception(e.toString().replaceAll('Exception: ', ''));
    }
  }

  Future<void> logout() async {
    await SessionManager.clearSession();
    _isAuthenticated = false;
    notifyListeners();
  }
}
