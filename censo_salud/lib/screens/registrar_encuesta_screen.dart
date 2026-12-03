import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:uuid/uuid.dart';

import '../database/db_helper.dart';
import '../services/session_manager.dart';
import 'modulo_salud_screen.dart';

class RegistrarEncuestaScreen extends StatefulWidget {
  const RegistrarEncuestaScreen({super.key});

  @override
  State<RegistrarEncuestaScreen> createState() => _RegistrarEncuestaScreenState();
}

class _RegistrarEncuestaScreenState extends State<RegistrarEncuestaScreen> {
  final _formKey = GlobalKey<FormState>();
  String? cedulaSeleccionada;
  String? tipoEncuestaSeleccionado;
  List<Map<String, dynamic>> _estudiantes = [];
  List<String> _tiposEncuesta = [];
  bool _guardando = false;
  bool mostrarBotonModulos = false;
  String? encuestaIdGuardada;

  @override
  void initState() {
    super.initState();
    _cargarEstudiantes();
    _cargarTipoEncuestaSegunRol();
  }

  Future<void> _cargarTipoEncuestaSegunRol() async {
    final session = await SessionManager.getSessionData();
    final rol = session['role'];

    if (rol == 'encuestador') {
      _tiposEncuesta = ['salud'];
    } else if (rol == 'odontologo') {
      _tiposEncuesta = ['salud_oral'];
    } else if (rol == 'admin') {
      _tiposEncuesta = ['salud', 'salud_oral'];
    } else {
      _tiposEncuesta = [];
    }

    setState(() {
      tipoEncuestaSeleccionado = _tiposEncuesta.isNotEmpty ? _tiposEncuesta[0] : null;
    });
  }

  Future<void> _cargarEstudiantes() async {
    final estudiantes = await DBHelper.database.then(
          (db) => db.query('estudiantes', orderBy: 'nombres ASC'),
    );
    setState(() {
      _estudiantes = estudiantes;
    });
  }

  Future<void> _guardarEncuesta() async {
    if (!_formKey.currentState!.validate()) return;
    if (tipoEncuestaSeleccionado == null) return;

    setState(() => _guardando = true);

    try {
      final session = await SessionManager.getSessionData();
      final usuarioId = session['user_id'];

      if (usuarioId == null) {
        throw Exception("No se encontró el ID del usuario en la sesión.");
      }

      final fecha = DateFormat('yyyy-MM-dd HH:mm:ss').format(DateTime.now());
      final uuid = const Uuid().v4();

      final encuesta = {
        'id': uuid,
        'usuario_id': usuarioId,
        'cedula_estudiante': cedulaSeleccionada,
        'fecha': fecha,
        'tipo_encuesta': tipoEncuestaSeleccionado,
      };

      final db = await DBHelper.database;
      await db.insert('encuestas', encuesta);

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("✅ Encuesta guardada exitosamente en SQLite"),
          backgroundColor: Colors.green,
        ),
      );

      setState(() {
        mostrarBotonModulos = true;
        encuestaIdGuardada = uuid;
      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text("❌ Error al guardar encuesta: $e"),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      setState(() => _guardando = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text("Registrar encuesta"),
        backgroundColor: const Color(0xFF1565C0),
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            Card(
              color: Colors.white,
              elevation: 6,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Form(
                  key: _formKey,
                  child: Column(
                    children: [
                      const Text(
                        'Selecciona el estudiante',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w600,
                          color: Color(0xFF1565C0),
                        ),
                      ),
                      const SizedBox(height: 24),
                      DropdownButtonFormField<String>(
                        value: cedulaSeleccionada,
                        items: _estudiantes.map((e) {
                          return DropdownMenuItem<String>(
                            value: e['cedula'],
                            child: Text('${e['nombres']} ${e['apellidos']}'),
                          );
                        }).toList(),
                        onChanged: (value) => setState(() => cedulaSeleccionada = value),
                        decoration: _inputDecoration('Estudiante'),
                        validator: (value) => value == null ? 'Seleccione un estudiante' : null,
                      ),
                      const SizedBox(height: 16),

                      if (_tiposEncuesta.length > 1)
                        DropdownButtonFormField<String>(
                          value: tipoEncuestaSeleccionado,
                          items: _tiposEncuesta.map((tipo) {
                            return DropdownMenuItem<String>(
                              value: tipo,
                              child: Text(tipo == 'salud' ? 'Encuesta de Salud' : 'Encuesta de Salud Oral'),
                            );
                          }).toList(),
                          onChanged: (value) => setState(() => tipoEncuestaSeleccionado = value),
                          decoration: _inputDecoration('Tipo de Encuesta'),
                        ),

                      const SizedBox(height: 30),
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: _guardando ? null : _guardarEncuesta,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF1565C0),
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 16),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            elevation: 4,
                          ),
                          child: _guardando
                              ? const CircularProgressIndicator(color: Colors.white)
                              : const Text(
                            'Guardar encuesta',
                            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
            const SizedBox(height: 20),

            if (mostrarBotonModulos && cedulaSeleccionada != null && encuestaIdGuardada != null)
              AnimatedOpacity(
                opacity: 1.0,
                duration: const Duration(milliseconds: 400),
                child: Padding(
                  padding: const EdgeInsets.only(top: 10),
                  child: InkWell(
                    onTap: () {
                      final estudiante = _estudiantes.firstWhere(
                            (e) => e['cedula'] == cedulaSeleccionada,
                      );

                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => ModuloSaludScreen(
                            cedulaEstudiante: cedulaSeleccionada!,
                            nombresEstudiante: '${estudiante['nombres']} ${estudiante['apellidos']}',
                            encuestaId: encuestaIdGuardada!,
                            tipoEncuesta: tipoEncuestaSeleccionado!,
                          ),
                        ),
                      );
                    },
                    borderRadius: BorderRadius.circular(18),
                    child: Ink(
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          colors: [Color(0xFF1976D2), Color(0xFF42A5F5)],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ),
                        borderRadius: BorderRadius.circular(18),
                        boxShadow: const [
                          BoxShadow(
                            color: Colors.black26,
                            blurRadius: 6,
                            offset: Offset(2, 3),
                          ),
                        ],
                      ),
                      child: Container(
                        width: double.infinity,
                        padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 24),
                        alignment: Alignment.center,
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: const [
                            Icon(Icons.medical_information, color: Colors.white),
                            SizedBox(width: 12),
                            Text(
                              "Llenar módulos",
                              style: TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.w600,
                                fontSize: 16,
                                letterSpacing: 0.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(String label) {
    return InputDecoration(
      labelText: label,
      border: const OutlineInputBorder(),
      filled: true,
      fillColor: Colors.white,
    );
  }
}
