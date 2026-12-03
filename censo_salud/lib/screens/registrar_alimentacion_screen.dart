import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:uuid/uuid.dart';
import 'package:censo_salud/models/alimentacion_model.dart';
import 'package:censo_salud/database/alimentacion_db.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/services/json_nutricion_service.dart';
import 'modulo_salud_screen.dart';

class RegistrarAlimentacionScreen extends StatefulWidget {
  final String encuestaId;
  final String cedulaEstudiante;
  final String nombresEstudiante;

  const RegistrarAlimentacionScreen({
    super.key,
    required this.encuestaId,
    required this.cedulaEstudiante,
    required this.nombresEstudiante,
  });

  @override
  State<RegistrarAlimentacionScreen> createState() => _RegistrarAlimentacionScreenState();
}

class _RegistrarAlimentacionScreenState extends State<RegistrarAlimentacionScreen> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _pesoController = TextEditingController();
  final TextEditingController _tallaController = TextEditingController();

  double? _imcCalculado;
  String _estadoImc = '';
  String _pesoEdad = '';
  String _tallaEdad = '';

  String _sexo = '';
  int _edadMeses = 0;
  int _edadAnios = 0;

  @override
  void initState() {
    super.initState();
    JsonNutricionService.cargarTablas();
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

      int edadMeses = 0;
      int edadAnios = 0;

      try {
        final fechaNacimiento = DateFormat('yyyy-MM-dd').parse(fechaNacimientoStr);
        final ahora = DateTime.now();
        final diferencia = ahora.difference(fechaNacimiento);

        edadMeses = (diferencia.inDays / 30.44).floor();
        edadAnios = (edadMeses / 12).floor();
        edadMeses = edadMeses % 12;
      } catch (_) {}

      setState(() {
        _sexo = sexo;
        _edadAnios = edadAnios;
        _edadMeses = edadMeses;
      });
    }
  }

  void _calcularIMC() {
    final peso = double.tryParse(_pesoController.text);
    final talla = double.tryParse(_tallaController.text);

    if (peso != null && talla != null && talla > 0) {
      final imc = peso / (talla * talla);
      final edadTotalMeses = (_edadAnios * 12 + _edadMeses);

      setState(() {
        _imcCalculado = double.parse(imc.toStringAsFixed(2));
        _estadoImc = JsonNutricionService.clasificarIMC(_sexo, edadTotalMeses, _imcCalculado!);
        _pesoEdad = JsonNutricionService.clasificarPeso(_sexo, edadTotalMeses, peso);
        _tallaEdad = JsonNutricionService.clasificarTalla(_sexo, edadTotalMeses, talla * 100);
      });
    }
  }

  Future<void> _guardar() async {
    if (!_formKey.currentState!.validate()) return;

    final peso = double.parse(_pesoController.text);
    final talla = double.parse(_tallaController.text);
    final imc = _imcCalculado ?? (peso / (talla * talla));

    final model = AlimentacionModel(
      id: const Uuid().v4(),
      encuestaId: widget.encuestaId,
      peso: peso,
      talla: talla,
      imc: imc,
      estadoImc: _estadoImc,
      pesoParaEdad: _pesoEdad,
      tallaParaEdad: _tallaEdad,
    );

    await AlimentacionDB.insertar(model);

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text("✅ Registro guardado en SQLite"),
        backgroundColor: Colors.green,
      ),
    );

    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => ModuloSaludScreen(
          cedulaEstudiante: widget.cedulaEstudiante,
          nombresEstudiante: widget.nombresEstudiante,
          encuestaId: widget.encuestaId,
          tipoEncuesta: 'salud', // ✅ agregado para evitar errores al regresar
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text("Alimentación y nutrición"),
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
                  Text(
                    "Estudiante: ${widget.nombresEstudiante}",
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                  Text("Cédula: ${widget.cedulaEstudiante}"),
                  Text("Sexo: $_sexo"),
                  Text("Edad: $_edadAnios años y $_edadMeses meses"),
                  const SizedBox(height: 24),

                  TextFormField(
                    controller: _pesoController,
                    keyboardType: TextInputType.number,
                    decoration: _inputDecoration("Peso (kg)"),
                    onChanged: (_) => _calcularIMC(),
                    validator: (value) => value == null || value.isEmpty ? "Ingrese el peso" : null,
                  ),
                  const SizedBox(height: 16),

                  TextFormField(
                    controller: _tallaController,
                    keyboardType: TextInputType.number,
                    decoration: _inputDecoration("Talla (m)"),
                    onChanged: (_) => _calcularIMC(),
                    validator: (value) => value == null || value.isEmpty ? "Ingrese la talla" : null,
                  ),
                  const SizedBox(height: 16),

                  Row(
                    children: [
                      const Text("IMC calculado: ", style: TextStyle(fontWeight: FontWeight.w600)),
                      Text(_imcCalculado?.toStringAsFixed(2) ?? "—",
                          style: const TextStyle(color: Colors.indigo, fontSize: 16)),
                    ],
                  ),
                  const SizedBox(height: 24),

                  _buildResultado("Estado IMC", _estadoImc),
                  _buildResultado("Peso para la edad", _pesoEdad),
                  _buildResultado("Talla para la edad", _tallaEdad),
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
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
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

  Widget _buildResultado(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        children: [
          Text("$label: ", style: const TextStyle(fontWeight: FontWeight.w600)),
          Expanded(child: Text(value, style: const TextStyle(color: Colors.black87))),
        ],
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
