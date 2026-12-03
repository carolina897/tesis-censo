import 'package:flutter/material.dart';
import 'package:uuid/uuid.dart';
import 'package:intl/intl.dart';
import 'package:censo_salud/models/tamizaje_visual_model.dart';
import 'package:censo_salud/database/tamizaje_visual_db.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'modulo_salud_screen.dart';

class RegistrarTamizajeScreen extends StatefulWidget {
  final String encuestaId;
  final String cedulaEstudiante;
  final String nombresEstudiante;

  const RegistrarTamizajeScreen({
    super.key,
    required this.encuestaId,
    required this.cedulaEstudiante,
    required this.nombresEstudiante,
  });

  @override
  State<RegistrarTamizajeScreen> createState() => _RegistrarTamizajeScreenState();
}

class _RegistrarTamizajeScreenState extends State<RegistrarTamizajeScreen> {
  final _formKey = GlobalKey<FormState>();
  String _sexo = '';
  int _edadMeses = 0;
  int _edadAnios = 0;

  final List<String> opcionesVision = [
    '20/10', '20/13', '20/15', '20/20', '20/25', '20/30',
    '20/40', '20/50','20/60', '20/70','20/80', '20/100', '20/200',
    'Visión cuenta dedos',
    'Movimiento de manos',
    'Percepción luminosa',
    'No percepción luminosa',
  ];

  final List<String> opcionesErrorAutomatico = [
    '20/40', '20/50','20/60', '20/70','20/80', '20/100', '20/200',
    'Visión cuenta dedos',
    'Movimiento de manos',
    'Percepción luminosa',
    'No percepción luminosa',
  ];

  String? sinLentesOI;
  String? sinLentesOD;
  String? conLentesOI;
  String? conLentesOD;

  String resultadoSinLentes = '';
  String? resultadoConLentes;

  @override
  void initState() {
    super.initState();
    _cargarDatosEstudiante();
  }

  Future<void> _cargarDatosEstudiante() async {
    final db = await DBHelper.database;
    final result = await db.query(
      'estudiantes',
      where: 'cedula = ?',
      whereArgs: [widget.cedulaEstudiante],
      limit: 1,
    );

    if (result.isNotEmpty) {
      final estudiante = result.first;
      final sexo = estudiante['sexo']?.toString() ?? '';
      final fechaNacimientoStr = estudiante['fecha_nacimiento']?.toString() ?? '';

      try {
        final fechaNacimiento = DateFormat('yyyy-MM-dd').parse(fechaNacimientoStr);
        final ahora = DateTime.now();
        final diferencia = ahora.difference(fechaNacimiento);
        int mesesTotales = (diferencia.inDays / 30.44).floor();
        setState(() {
          _sexo = sexo;
          _edadAnios = (mesesTotales / 12).floor();
          _edadMeses = mesesTotales % 12;
        });
      } catch (_) {}
    }
  }

  void _calcularResultadosSeparados() {
    bool esError(String? valor) {
      return valor != null && opcionesErrorAutomatico.contains(valor);
    }

    if (esError(sinLentesOI) || esError(sinLentesOD)) {
      resultadoSinLentes = 'CON ERROR DE REFRACCIÓN';
    } else if (sinLentesOI != null && sinLentesOD != null) {
      resultadoSinLentes = 'SIN ERROR DE REFRACCIÓN';
    } else {
      resultadoSinLentes = '';
    }

    if (esError(conLentesOI) || esError(conLentesOD)) {
      resultadoConLentes = 'CON ERROR DE REFRACCIÓN';
    } else if (conLentesOI != null && conLentesOD != null) {
      resultadoConLentes = 'SIN ERROR DE REFRACCIÓN';
    } else {
      resultadoConLentes = null;
    }

    setState(() {});
  }

  Future<void> _guardar() async {
    if (!_formKey.currentState!.validate()) return;

    _calcularResultadosSeparados();

    final model = TamizajeVisualModel(
      id: const Uuid().v4(),
      encuestaId: widget.encuestaId,
      ojoIzquierdoSinLentes: sinLentesOI!,
      ojoDerechoSinLentes: sinLentesOD!,
      ojoIzquierdoConLentes: conLentesOI,
      ojoDerechoConLentes: conLentesOD,
      resultadoSinLentes: resultadoSinLentes,
      resultadoConLentes: resultadoConLentes,
    );

    await TamizajeVisualDB.insertar(model);

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text("✅ Registro guardado en SQLite"), backgroundColor: Colors.green),
    );

    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => ModuloSaludScreen(
          cedulaEstudiante: widget.cedulaEstudiante,
          nombresEstudiante: widget.nombresEstudiante,
          encuestaId: widget.encuestaId,
          tipoEncuesta: 'salud',
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text("Tamizaje visual"),
        backgroundColor: const Color(0xFF1565C0),
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Card(
          color: Colors.white,
          elevation: 6,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text("Estudiante: ${widget.nombresEstudiante}", style: const TextStyle(fontWeight: FontWeight.bold)),
                  Text("Cédula: ${widget.cedulaEstudiante}"),
                  Text("Sexo: $_sexo"),
                  Text("Edad: $_edadAnios años y $_edadMeses meses"),
                  const SizedBox(height: 20),
                  _buildDropdown("Examen sin lentes - Ojo Izquierdo", sinLentesOI, (val) {
                    setState(() => sinLentesOI = val);
                    _calcularResultadosSeparados();
                  }),
                  const SizedBox(height: 16),
                  _buildDropdown("Examen sin lentes - Ojo Derecho", sinLentesOD, (val) {
                    setState(() => sinLentesOD = val);
                    _calcularResultadosSeparados();
                  }),
                  const SizedBox(height: 16),
                  _buildDropdown("Examen con lentes - Ojo Izquierdo (opcional)", conLentesOI, (val) {
                    setState(() => conLentesOI = val);
                    _calcularResultadosSeparados();
                  }),
                  const SizedBox(height: 16),
                  _buildDropdown("Examen con lentes - Ojo Derecho (opcional)", conLentesOD, (val) {
                    setState(() => conLentesOD = val);
                    _calcularResultadosSeparados();
                  }),
                  const SizedBox(height: 24),
                  Text(
                    "Resultado sin lentes: $resultadoSinLentes",
                    style: TextStyle(
                      fontWeight: FontWeight.w600,
                      color: resultadoSinLentes == 'CON ERROR DE REFRACCIÓN'
                          ? Colors.red
                          : resultadoSinLentes == 'SIN ERROR DE REFRACCIÓN'
                          ? Colors.green
                          : Colors.black,
                    ),
                  ),
                  Text(
                    "Resultado con lentes: ${resultadoConLentes ?? '—'}",
                    style: TextStyle(
                      fontWeight: FontWeight.w600,
                      color: resultadoConLentes == 'CON ERROR DE REFRACCIÓN'
                          ? Colors.red
                          : resultadoConLentes == 'SIN ERROR DE REFRACCIÓN'
                          ? Colors.green
                          : Colors.black,
                    ),
                  ),
                  const SizedBox(height: 30),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      icon: const Icon(Icons.check_circle_outline),
                      label: const Text("Guardar registro", style: TextStyle(fontSize: 16)),
                      onPressed: _guardar,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF1565C0),
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        elevation: 4,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildDropdown(String label, String? value, Function(String?) onChanged) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontWeight: FontWeight.w600)),
        const SizedBox(height: 6),
        DropdownButtonFormField<String>(
          value: value,
          items: opcionesVision.map((op) => DropdownMenuItem(value: op, child: Text(op))).toList(),
          onChanged: onChanged,
          decoration: const InputDecoration(
            border: OutlineInputBorder(),
            filled: true,
            fillColor: Colors.white,
          ),
          validator: (val) {
            if (label.contains('sin lentes') && val == null) {
              return "Seleccione una opción";
            }
            return null;
          },
        ),
      ],
    );
  }
}
