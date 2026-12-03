import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:censo_salud/services/session_manager.dart';
import 'package:censo_salud/login_page.dart';

import 'package:censo_salud/screens/registrar_unidad_screen.dart';
import 'package:censo_salud/screens/ver_unidades_screen.dart';
import 'package:censo_salud/screens/registrar_estudiante_screen.dart';
import 'package:censo_salud/screens/ver_estudiantes_screen.dart';
import 'package:censo_salud/screens/sincronizar_screen.dart';
import 'package:censo_salud/screens/registrar_encuesta_screen.dart';
import 'package:censo_salud/screens/ver_encuestas_screen.dart';

class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});

  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  String? unidadSeleccionada;

  @override
  void initState() {
    super.initState();
    _cargarUnidadSeleccionada();
  }

  Future<void> _cargarUnidadSeleccionada() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      unidadSeleccionada = prefs.getString('unidad_nombre');
    });
  }

  void _logout(BuildContext context) async {
    await SessionManager.clearSession();
    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(builder: (_) => const LoginPage()),
          (route) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const FittedBox(
          fit: BoxFit.scaleDown,
          child: Text("Panel principal del censo de salud"),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.exit_to_app),
            tooltip: 'Cerrar sesión',
            onPressed: () => _logout(context),
          ),
        ],
      ),
      body: Container(
        padding: const EdgeInsets.all(20),
        color: Colors.grey[100],
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              "Bienvenido 👋",
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
            ),
            if (unidadSeleccionada != null) ...[
              const SizedBox(height: 10),
              Text(
                "🏫 Unidad activa: $unidadSeleccionada",
                style: const TextStyle(fontSize: 16, color: Colors.deepPurple),
              ),
            ],
            const SizedBox(height: 20),
            const Text(
              "Selecciona una acción:",
              style: TextStyle(fontSize: 16, color: Colors.black54),
            ),
            const SizedBox(height: 20),
            Expanded(
              child: ListView(
                children: [
                  _buildMenuItem(
                    context,
                    icon: Icons.school,
                    title: "Seleccionar unidad educativa",
                    color: Colors.orange.shade100,
                    onTap: () async {
                      final result = await Navigator.push(
                        context,
                        MaterialPageRoute(builder: (_) => const RegistrarUnidadScreen()),
                      );
                      if (result == true) {
                        _cargarUnidadSeleccionada();
                      }
                    },
                  ),
                  _buildMenuItem(
                    context,
                    icon: Icons.list_alt,
                    title: "Ver unidades registradas",
                    color: Colors.orange.shade50,
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => VerUnidadesScreen())),
                  ),
                  _buildMenuItem(
                    context,
                    icon: Icons.person_add_alt,
                    title: "Seleccionar estudiante",
                    color: Colors.blue.shade100,
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => RegistrarEstudianteScreen())),
                  ),
                  _buildMenuItem(
                    context,
                    icon: Icons.people,
                    title: "Ver estudiantes registrados",
                    color: Colors.purple.shade100,
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => VerEstudiantesScreen())),
                  ),
                  _buildMenuItem(
                    context,
                    icon: Icons.assignment,
                    title: "Llenar encuesta de salud",
                    color: Colors.green.shade100,
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => RegistrarEncuestaScreen())),
                  ),
                  _buildMenuItem(
                    context,
                    icon: Icons.visibility,
                    title: "Ver encuestas registradas",
                    color: Colors.green.shade50,
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => VerEncuestasScreen())),
                  ),
                  _buildMenuItem(
                    context,
                    icon: Icons.sync,
                    title: "Sincronizar información (offline)",
                    color: Colors.teal.shade100,
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => SincronizarScreen())),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMenuItem(
      BuildContext context, {
        required IconData icon,
        required String title,
        required VoidCallback onTap,
        required Color color,
      }) {
    return Card(
      elevation: 4,
      color: color,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      margin: const EdgeInsets.symmetric(vertical: 8),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(vertical: 12, horizontal: 20),
        leading: Icon(icon, size: 30, color: Colors.black87),
        title: Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w500)),
        trailing: const Icon(Icons.arrow_forward_ios, size: 18),
        onTap: onTap,
      ),
    );
  }
}
