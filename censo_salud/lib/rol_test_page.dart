import 'package:flutter/material.dart';
import 'package:censo_salud/services/session_manager.dart';
import 'login_page.dart';

class RolTestPage extends StatelessWidget {
  final String rol;

  const RolTestPage({super.key, required this.rol});

  void _logout(BuildContext context) async {
    await SessionManager.clearSession();
    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(builder: (_) => LoginPage()),
          (route) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Pantalla de Rol"),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Cerrar sesión',
            onPressed: () => _logout(context),
          ),
        ],
      ),
      body: Center(
        child: Text(
          "Bienvenido, tu rol es: $rol",
          style: const TextStyle(fontSize: 20),
        ),
      ),
    );
  }
}
