import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:uuid/uuid.dart';
import 'package:censo_salud/models/salud_mental_model.dart';
import 'package:censo_salud/database/salud_mental_db.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'modulo_salud_screen.dart';

class RegistrarSaludMentalScreen extends StatefulWidget {
  final String encuestaId;
  final String cedulaEstudiante;
  final String nombresEstudiante;

  const RegistrarSaludMentalScreen({
    super.key,
    required this.encuestaId,
    required this.cedulaEstudiante,
    required this.nombresEstudiante,
  });

  @override
  State<RegistrarSaludMentalScreen> createState() => _RegistrarSaludMentalScreenState();
}

class _RegistrarSaludMentalScreenState extends State<RegistrarSaludMentalScreen> {
  final _formKey = GlobalKey<FormState>();
  String _sexo = '';
  int _edadAnios = 0;
  int _edadMeses = 0;

  final Map<String, String> respuestas = {};
  final List<String> opciones = ['NO', 'SI'];

  @override
  void initState() {
    super.initState();
    _cargarDatosEstudiante();
    _inicializarRespuestas();
  }

  void _inicializarRespuestas() {
    final campos = [
      "violencia_fisica_familiar", "violencia_fisica_escolar", "violencia_fisica_otro",
      "violencia_psicologica_familiar", "violencia_psicologica_escolar", "violencia_psicologica_otro",
      "violencia_sexual_familiar", "violencia_sexual_escolar", "violencia_sexual_otro",
      "alcohol_pasado", "alcohol_actual",
      "tabaco_pasado", "tabaco_actual",
      "drogas_pasado", "drogas_actual",
      "ansiedad_pasada", "ansiedad_actual",
      "depresion_pasada", "depresion_actual",
      "intento_suicidio_pasado", "intento_suicidio_actual",
    ];
    for (var campo in campos) {
      respuestas[campo] = 'NO';
    }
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
      final est = result.first;
      final sexo = est['sexo']?.toString() ?? '';
      final fechaNacimientoStr = est['fecha_nacimiento']?.toString() ?? '';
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

  Future<void> _guardar() async {
    if (!_formKey.currentState!.validate()) return;

    final model = SaludMentalModel(
      id: const Uuid().v4(),
      encuestaId: widget.encuestaId,
      violenciaFisicaFamiliar: respuestas["violencia_fisica_familiar"] == 'SI',
      violenciaFisicaEscolar: respuestas["violencia_fisica_escolar"] == 'SI',
      violenciaFisicaOtro: respuestas["violencia_fisica_otro"] == 'SI',
      violenciaPsicologicaFamiliar: respuestas["violencia_psicologica_familiar"] == 'SI',
      violenciaPsicologicaEscolar: respuestas["violencia_psicologica_escolar"] == 'SI',
      violenciaPsicologicaOtro: respuestas["violencia_psicologica_otro"] == 'SI',
      violenciaSexualFamiliar: respuestas["violencia_sexual_familiar"] == 'SI',
      violenciaSexualEscolar: respuestas["violencia_sexual_escolar"] == 'SI',
      violenciaSexualOtro: respuestas["violencia_sexual_otro"] == 'SI',
      alcoholPasado: respuestas["alcohol_pasado"] == 'SI',
      alcoholActual: respuestas["alcohol_actual"] == 'SI',
      tabacoPasado: respuestas["tabaco_pasado"] == 'SI',
      tabacoActual: respuestas["tabaco_actual"] == 'SI',
      drogasPasado: respuestas["drogas_pasado"] == 'SI',
      drogasActual: respuestas["drogas_actual"] == 'SI',
      ansiedadPasada: respuestas["ansiedad_pasada"] == 'SI',
      ansiedadActual: respuestas["ansiedad_actual"] == 'SI',
      depresionPasada: respuestas["depresion_pasada"] == 'SI',
      depresionActual: respuestas["depresion_actual"] == 'SI',
      intentoSuicidioPasado: respuestas["intento_suicidio_pasado"] == 'SI',
      intentoSuicidioActual: respuestas["intento_suicidio_actual"] == 'SI',
    );

    await SaludMentalDB.insertar(model);

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text("✅ Registro de salud mental guardado"), backgroundColor: Colors.green),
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

  Color _labelColor(String key) {
    if (key.contains('pasado')) return const Color(0xFF1565C0);
    if (key.contains('actual')) return const Color(0xFFD32F2F);
    if (key.contains('familiar')) return const Color(0xFF1565C0);
    if (key.contains('escolar')) return const Color(0xFF2E7D32);
    if (key.contains('otro')) return const Color(0xFF8E24AA);
    return const Color(0xFF37474F);
  }

  OutlineInputBorder _bordeCampo(String key) {
    Color color;
    if (key.contains('pasado')) {
      color = const Color(0xFFBDBDBD); // gris
    } else if (key.contains('actual')) {
      color = const Color(0xFFD32F2F); // rojo
    } else {
      color = const Color(0xFF1565C0); // azul
    }
    return OutlineInputBorder(
      borderSide: BorderSide(color: color, width: 2),
      borderRadius: BorderRadius.circular(8),
    );
  }

  TextStyle _opcionColor(String value) {
    return TextStyle(
      color: value == 'SI' ? Colors.red : Colors.green,
      fontWeight: FontWeight.bold,
    );
  }

  Widget _buildDropdown(String label, String key) {
    return Padding(
      padding: const EdgeInsets.only(top: 10),
      child: DropdownButtonFormField<String>(
        value: respuestas[key],
        decoration: InputDecoration(
          labelText: label,
          labelStyle: TextStyle(
            color: _labelColor(key),
            fontWeight: FontWeight.bold,
            fontSize: 14,
          ),
          border: _bordeCampo(key),
          enabledBorder: _bordeCampo(key),
          focusedBorder: _bordeCampo(key),
          filled: true,
          fillColor: Colors.white,
        ),
        dropdownColor: Colors.white,
        style: _opcionColor(respuestas[key]!),
        items: opciones
            .map((opcion) => DropdownMenuItem(
          value: opcion,
          child: Text(opcion, style: _opcionColor(opcion)),
        ))
            .toList(),
        onChanged: (valor) {
          setState(() {
            respuestas[key] = valor!;
          });
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text("Salud mental"),
        backgroundColor: const Color(0xFF1565C0),
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Card(
          elevation: 5,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: Padding(
            padding: const EdgeInsets.all(20),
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
                  const Text("🚨 Antecedentes de violencia", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 17)),
                  _buildDropdown("Violencia Física (Familiar)", "violencia_fisica_familiar"),
                  _buildDropdown("Violencia Física (Escolar)", "violencia_fisica_escolar"),
                  _buildDropdown("Violencia Física (Otro)", "violencia_fisica_otro"),
                  _buildDropdown("Violencia Psicológica (Familiar)", "violencia_psicologica_familiar"),
                  _buildDropdown("Violencia Psicológica (Escolar)", "violencia_psicologica_escolar"),
                  _buildDropdown("Violencia Psicológica (Otro)", "violencia_psicologica_otro"),
                  _buildDropdown("Violencia Sexual (Familiar)", "violencia_sexual_familiar"),
                  _buildDropdown("Violencia Sexual (Escolar)", "violencia_sexual_escolar"),
                  _buildDropdown("Violencia Sexual (Otro)", "violencia_sexual_otro"),
                  const SizedBox(height: 20),
                  const Text("💉🚭 Consumo de sustancias", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 17)),
                  _buildDropdown("Alcohol (Pasado)", "alcohol_pasado"),
                  _buildDropdown("Alcohol (Actual)", "alcohol_actual"),
                  _buildDropdown("Tabaco (Pasado)", "tabaco_pasado"),
                  _buildDropdown("Tabaco (Actual)", "tabaco_actual"),
                  _buildDropdown("Drogas (Pasado)", "drogas_pasado"),
                  _buildDropdown("Drogas (Actual)", "drogas_actual"),
                  const SizedBox(height: 20),
                  const Text("👥 Estado emocional", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 17)),
                  _buildDropdown("Ansiedad (Pasada)", "ansiedad_pasada"),
                  _buildDropdown("Ansiedad (Actual)", "ansiedad_actual"),
                  _buildDropdown("Depresión (Pasada)", "depresion_pasada"),
                  _buildDropdown("Depresión (Actual)", "depresion_actual"),
                  _buildDropdown("Intento de suicidio (Pasado)", "intento_suicidio_pasado"),
                  _buildDropdown("Intento de suicidio (Actual)", "intento_suicidio_actual"),
                  const SizedBox(height: 30),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      icon: const Icon(Icons.save_alt),
                      label: const Text("Guardar registro"),
                      onPressed: _guardar,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF1565C0),
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        elevation: 4,
                      ),
                    ),
                  )
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
