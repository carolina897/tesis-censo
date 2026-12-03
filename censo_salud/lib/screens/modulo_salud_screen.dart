import 'package:flutter/material.dart';
import '../dashboard_page.dart';

import 'registrar_alimentacion_screen.dart';
import 'ver_alimentacion_screen.dart';
import 'registrar_vacunacion_screen.dart';
import 'ver_vacunacion_screen.dart';
import 'registrar_tamizaje_screen.dart';
import 'ver_tamizaje_screen.dart';
import 'registrar_salud_oral_screen.dart';
import 'ver_salud_oral_screen.dart';
import 'registrar_salud_mental_screen.dart';
import 'ver_salud_mental_screen.dart';
import 'registrar_higiene_screen.dart';
import 'ver_higiene_screen.dart';

import '../services/session_manager.dart';

class ModuloSaludScreen extends StatefulWidget {
  final String cedulaEstudiante;
  final String nombresEstudiante;
  final String encuestaId;
  final String tipoEncuesta;

  const ModuloSaludScreen({
    super.key,
    required this.cedulaEstudiante,
    required this.nombresEstudiante,
    required this.encuestaId,
    required this.tipoEncuesta,
  });

  @override
  State<ModuloSaludScreen> createState() => _ModuloSaludScreenState();
}

class _ModuloSaludScreenState extends State<ModuloSaludScreen> {
  String _rolUsuario = '';

  @override
  void initState() {
    super.initState();
    _cargarRol();
  }

  Future<void> _cargarRol() async {
    final session = await SessionManager.getSessionData();
    setState(() {
      _rolUsuario = session['role'] ?? '';
    });
  }

  Future<bool> _mostrarDialogoSalida() async {
    final shouldPop = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text("Confirmación"),
        content: const Text("¿Desea guardar los cambios de la actual encuesta y regresar al menú principal para realizar una nueva encuesta?"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text("Cancelar"),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text("Sí, regresar"),
          ),
        ],
      ),
    );
    return shouldPop == true;
  }

  @override
  Widget build(BuildContext context) {
    return WillPopScope(
      onWillPop: () async {
        final salir = await _mostrarDialogoSalida();
        if (salir) {
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(builder: (_) => const DashboardPage()),
          );
        }
        return false;
      },
      child: Scaffold(
        backgroundColor: const Color(0xFFF5F6FA),
        appBar: AppBar(
          title: const Text("Módulos de salud"),
          backgroundColor: const Color(0xFF1565C0),
          foregroundColor: Colors.white,
        ),
        body: Stack(
          children: [
            SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    "Completa los módulos de salud para el estudiante:",
                    style: TextStyle(fontSize: 16),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    "Estudiante: ${widget.nombresEstudiante}",
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF1565C0),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    "Cédula: ${widget.cedulaEstudiante}",
                    style: const TextStyle(fontSize: 14, color: Colors.black87),
                  ),
                  const SizedBox(height: 24),

                  if ((widget.tipoEncuesta == 'salud') && (_rolUsuario == 'encuestador' || _rolUsuario == 'admin')) ...[
                    _buildCard(
                      context,
                      icon: Icons.restaurant,
                      color: Colors.orange.shade100,
                      text: "Alimentación y nutrición",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(
                          builder: (_) => RegistrarAlimentacionScreen(
                            encuestaId: widget.encuestaId,
                            cedulaEstudiante: widget.cedulaEstudiante,
                            nombresEstudiante: widget.nombresEstudiante,
                          ),
                        ));
                      },
                    ),
                    const SizedBox(height: 12),
                    _buildCard(
                      context,
                      icon: Icons.list_alt,
                      color: Colors.orange.shade200,
                      text: "Ver registros de alimentación",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(builder: (_) => const VerAlimentacionScreen()));
                      },
                    ),
                    const SizedBox(height: 16),
                    _buildCard(
                      context,
                      icon: Icons.vaccines,
                      color: Colors.lightBlue.shade100,
                      text: "Vacunación",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(
                          builder: (_) => RegistrarVacunacionScreen(
                            encuestaId: widget.encuestaId,
                            cedulaEstudiante: widget.cedulaEstudiante,
                            nombresEstudiante: widget.nombresEstudiante,
                          ),
                        ));
                      },
                    ),
                    const SizedBox(height: 12),
                    _buildCard(
                      context,
                      icon: Icons.list_alt,
                      color: Colors.lightBlue.shade200,
                      text: "Ver registros de vacunación",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(builder: (_) => const VerVacunacionScreen()));
                      },
                    ),
                    const SizedBox(height: 16),
                    _buildCard(
                      context,
                      icon: Icons.remove_red_eye,
                      color: Colors.green.shade100,
                      text: "Tamizaje visual",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(
                          builder: (_) => RegistrarTamizajeScreen(
                            encuestaId: widget.encuestaId,
                            cedulaEstudiante: widget.cedulaEstudiante,
                            nombresEstudiante: widget.nombresEstudiante,
                          ),
                        ));
                      },
                    ),
                    const SizedBox(height: 12),
                    _buildCard(
                      context,
                      icon: Icons.list_alt,
                      color: Colors.green.shade200,
                      text: "Ver registros de tamizaje visual",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(builder: (_) => const VerTamizajeScreen()));
                      },
                    ),
                    const SizedBox(height: 16),
                    _buildCard(
                      context,
                      icon: Icons.psychology_alt,
                      color: Colors.indigo.shade100,
                      text: "Salud mental",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(
                          builder: (_) => RegistrarSaludMentalScreen(
                            encuestaId: widget.encuestaId,
                            cedulaEstudiante: widget.cedulaEstudiante,
                            nombresEstudiante: widget.nombresEstudiante,
                          ),
                        ));
                      },
                    ),
                    const SizedBox(height: 12),
                    _buildCard(
                      context,
                      icon: Icons.list_alt,
                      color: Colors.indigo.shade200,
                      text: "Ver registros de salud mental",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(builder: (_) => const VerSaludMentalScreen()));
                      },
                    ),
                    const SizedBox(height: 16),
                    _buildCard(
                      context,
                      icon: Icons.clean_hands,
                      color: Colors.deepPurple.shade100,
                      text: "Higiene y saneamiento",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(
                          builder: (_) => RegistrarHigieneScreen(
                            encuestaId: widget.encuestaId,
                            cedulaEstudiante: widget.cedulaEstudiante,
                            nombresEstudiante: widget.nombresEstudiante,
                          ),
                        ));
                      },
                    ),
                    const SizedBox(height: 12),
                    _buildCard(
                      context,
                      icon: Icons.list_alt,
                      color: Colors.deepPurple.shade200,
                      text: "Ver registros de higiene",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(builder: (_) => const VerHigieneScreen()));
                      },
                    ),
                    const SizedBox(height: 16),
                  ],

                  if (_rolUsuario == 'odontologo' || widget.tipoEncuesta == 'salud_oral') ...[
                    _buildCard(
                      context,
                      icon: Icons.medical_services,
                      color: Colors.teal.shade100,
                      text: "Salud oral",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(
                          builder: (_) => RegistrarSaludOralScreen(
                            encuestaId: widget.encuestaId,
                            cedulaEstudiante: widget.cedulaEstudiante,
                            nombresEstudiante: widget.nombresEstudiante,
                          ),
                        ));
                      },
                    ),
                    const SizedBox(height: 12),
                    _buildCard(
                      context,
                      icon: Icons.list_alt,
                      color: Colors.teal.shade200,
                      text: "Ver registros de salud oral",
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(builder: (_) => const VerSaludOralScreen()));
                      },
                    ),
                  ],
                ],
              ),
            ),
            Positioned(
              top: 12,
              right: 12,
              child: IconButton(
                icon: const Icon(Icons.home, color: Colors.blueAccent),
                tooltip: 'Volver al menú principal',
                onPressed: () async {
                  final salir = await _mostrarDialogoSalida();
                  if (salir) {
                    Navigator.pushReplacement(
                      context,
                      MaterialPageRoute(builder: (_) => const DashboardPage()),
                    );
                  }
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCard(BuildContext context, {
    required IconData icon,
    required Color color,
    required String text,
    required VoidCallback onTap,
  }) {
    return Material(
      color: color,
      elevation: 4,
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 18),
          child: Row(
            children: [
              Icon(icon, size: 28, color: Colors.black87),
              const SizedBox(width: 20),
              Expanded(
                child: Text(
                  text,
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
              ),
              const Icon(Icons.arrow_forward_ios, size: 16, color: Colors.black45),
            ],
          ),
        ),
      ),
    );
  }
}
