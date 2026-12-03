import 'package:shared_preferences/shared_preferences.dart';

class SessionManager {
  static const String tokenKey = 'user_token';
  static const String userIdKey = 'user_id'; // Cambiado por claridad
  static const String roleKey = 'user_role';

  // Guardar sesión offline
  static Future<void> saveSession(String token, String userId, String role) async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.setString(tokenKey, token);
    await prefs.setString(userIdKey, userId);
    await prefs.setString(roleKey, role);
  }

  // Comprobar si el usuario está logueado (offline)
  static Future<bool> isLoggedIn() async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    return prefs.containsKey(tokenKey);
  }

  // Obtener información del usuario guardada offline
  static Future<Map<String, String?>> getSessionData() async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    return {
      'token': prefs.getString(tokenKey),
      'user_id': prefs.getString(userIdKey),
      'role': prefs.getString(roleKey),
    };
  }

  // Cerrar sesión (offline)
  static Future<void> clearSession() async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.remove(tokenKey);
    await prefs.remove(userIdKey);
    await prefs.remove(roleKey);
  }
}
