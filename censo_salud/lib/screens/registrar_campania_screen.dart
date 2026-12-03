import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:uuid/uuid.dart';
import 'package:censo_salud/database/registro_campania_db.dart';
import 'package:censo_salud/models/registro_campania_model.dart';
import 'package:censo_salud/screens/registrar_vacunacion_screen.dart';

class RegistrarCampaniaScreen extends StatefulWidget {
  final String encuestaId;
  final String campaniaId;
  final String campaniaNombre;
  final String vacuna;
  final int edadDesdeAnios;
  final int edadHastaAnios;
  final String fechaInicio; // ✅ nuevo campo
  final String fechaFin;    // ✅ nuevo campo
  final String sexo;
  final int edadAnios;
  final String cedulaEstudiante;
  final String nombresEstudiante;

  const RegistrarCampaniaScreen({
    super.key,
    required this.encuestaId,
    required this.campaniaId,
    required this.campaniaNombre,
    required this.vacuna,
    required this.edadDesdeAnios,
    required this.edadHastaAnios,
    required this.fechaInicio,
    required this.fechaFin,
    required this.sexo,
    required this.edadAnios,
    required this.cedulaEstudiante,
    required this.nombresEstudiante,
  });

  @override
  State<RegistrarCampaniaScreen> createState() => _RegistrarCampaniaScreenState();
}

class _RegistrarCampaniaScreenState extends State<RegistrarCampaniaScreen> {
  DateTime? _fechaVacunacion;

  Future<void> _guardarRegistro() async {
    if (_fechaVacunacion == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("⚠️ Seleccione una fecha de vacunación"), backgroundColor: Colors.red),
      );
      return;
    }

    final nuevoRegistro = RegistroCampaniaModel(
      id: const Uuid().v4(),
      encuestaId: widget.encuestaId,
      campaniaId: widget.campaniaId,
      fechaVacunacion: DateFormat('yyyy-MM-dd').format(_fechaVacunacion!),
      createdAt: DateFormat('yyyy-MM-dd HH:mm:ss').format(DateTime.now()),
    );

    try {
      await RegistroCampaniaDB.insertar(nuevoRegistro);

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("✅ Campaña registrada con éxito"), backgroundColor: Colors.green),
      );

      await Future.delayed(const Duration(seconds: 1));

      if (mounted) {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (_) => RegistrarVacunacionScreen(
              encuestaId: widget.encuestaId,
              cedulaEstudiante: widget.cedulaEstudiante,
              nombresEstudiante: widget.nombresEstudiante,
            ),
          ),
        );
      }
    } catch (e) {
      print("❌ Error al guardar campaña: $e");
    }
  }

  String _formatearFecha(String fecha) {
    try {
      final parsed = DateFormat('yyyy-MM-dd').parse(fecha);
      return DateFormat('dd/MM/yyyy').format(parsed);
    } catch (_) {
      return fecha;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text("Registro de campaña"),
        backgroundColor: Colors.orange.shade700,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Card(
          elevation: 6,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          color: Colors.white,
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  "Detalles de la campaña",
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 12),
                Text("🧪 Campaña: ${widget.campaniaNombre}", style: const TextStyle(fontSize: 15)),
                Text("💉 Vacuna: ${widget.vacuna}", style: const TextStyle(fontSize: 15)),
                Text("🎯 Edad objetivo: ${widget.edadDesdeAnios} a ${widget.edadHastaAnios} años", style: const TextStyle(fontSize: 15)),
                Text("📅 Vigencia: ${_formatearFecha(widget.fechaInicio)} hasta ${_formatearFecha(widget.fechaFin)}", style: const TextStyle(fontSize: 15, color: Colors.blue)),
                const SizedBox(height: 12),
                Text("♀️ Sexo del estudiante: ${widget.sexo}", style: const TextStyle(fontSize: 15)),
                Text("📅 Edad actual: ${widget.edadAnios} años", style: const TextStyle(fontSize: 15)),
                const SizedBox(height: 24),

                Text("Fecha de vacunación", style: const TextStyle(fontWeight: FontWeight.w500)),
                const SizedBox(height: 6),
                GestureDetector(
                  onTap: () async {
                    final seleccionada = await showDatePicker(
                      context: context,
                      initialDate: DateTime.now(),
                      firstDate: DateTime(2010),
                      lastDate: DateTime.now(),
                    );
                    if (seleccionada != null) {
                      setState(() => _fechaVacunacion = seleccionada);
                    }
                  },
                  child: AbsorbPointer(
                    child: TextFormField(
                      decoration: const InputDecoration(
                        hintText: "Seleccione la fecha",
                        border: OutlineInputBorder(),
                        filled: true,
                        fillColor: Colors.white,
                      ),
                      controller: TextEditingController(
                        text: _fechaVacunacion != null
                            ? DateFormat('yyyy-MM-dd').format(_fechaVacunacion!)
                            : '',
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 24),

                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    icon: const Icon(Icons.save_alt_rounded),
                    label: const Text("Guardar campaña"),
                    onPressed: _guardarRegistro,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.orange.shade700,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
