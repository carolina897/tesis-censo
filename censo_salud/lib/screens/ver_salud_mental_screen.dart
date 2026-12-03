import 'package:flutter/material.dart';
import 'package:censo_salud/models/salud_mental_model.dart';
import 'package:censo_salud/database/salud_mental_db.dart';
import 'package:censo_salud/database/db_helper.dart';

class VerSaludMentalScreen extends StatefulWidget {
  const VerSaludMentalScreen({super.key});

  @override
  State<VerSaludMentalScreen> createState() => _VerSaludMentalScreenState();
}

class _VerSaludMentalScreenState extends State<VerSaludMentalScreen> {
  Map<String, List<Map<String, dynamic>>> agrupados = {};

  @override
  void initState() {
    super.initState();
    _cargarRegistros();
  }

  Future<void> _cargarRegistros() async {
    final db = await DBHelper.database;
    final registros = await SaludMentalDB.obtenerTodos();
    final encuestas = await db.query('encuestas');
    final estudiantes = await db.query('estudiantes');

    Map<String, String> cedulaPorEncuesta = {
      for (var e in encuestas) e['id'] as String: e['cedula_estudiante'] as String
    };

    Map<String, Map<String, dynamic>> estudiantePorCedula = {
      for (var est in estudiantes) est['cedula'] as String: est
    };

    Map<String, List<Map<String, dynamic>>> temp = {};

    for (var r in registros) {
      final cedula = cedulaPorEncuesta[r.encuestaId];
      final estudiante = estudiantePorCedula[cedula ?? ''];

      if (cedula != null && estudiante != null) {
        final nombreCompleto = '${estudiante["nombres"]} ${estudiante["apellidos"]}';
        temp[nombreCompleto] = temp[nombreCompleto] ?? [];
        temp[nombreCompleto]!.add({
          "cedula": cedula,
          "registro": r,
        });
      }
    }

    setState(() => agrupados = temp);
  }

  Color _labelColor(String campo) {
    if (campo.contains('pasado')) return const Color(0xFF1565C0); // Azul
    if (campo.contains('actual')) return const Color(0xFFD32F2F); // Rojo
    if (campo.contains('familiar')) return const Color(0xFF1565C0);
    if (campo.contains('escolar')) return const Color(0xFF2E7D32);
    if (campo.contains('otro')) return const Color(0xFF8E24AA);
    return const Color(0xFF37474F); // Default
  }

  TextStyle _valorStyle(bool valor) {
    return TextStyle(
      color: valor ? Colors.red : Colors.green,
      fontWeight: FontWeight.bold,
    );
  }

  Widget _itemCampo(String label, bool valor, String key) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2),
      child: Row(
        children: [
          Expanded(
            child: Text(
              "$label:",
              style: TextStyle(
                color: _labelColor(key),
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
          Text(
            valor ? "SI" : "NO",
            style: _valorStyle(valor),
          ),
        ],
      ),
    );
  }

  Widget _bloque(String titulo, IconData icono, List<Widget> campos) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SizedBox(height: 16),
        Row(
          children: [
            Icon(icono, color: Colors.black54),
            const SizedBox(width: 8),
            Text(
              titulo,
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
          ],
        ),
        const Divider(),
        ...campos,
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Registros de salud mental"),
        backgroundColor: const Color(0xFF1565C0),
        foregroundColor: Colors.white,
      ),
      body: agrupados.isEmpty
          ? const Center(child: Text("No hay registros disponibles."))
          : ListView(
        padding: const EdgeInsets.all(12),
        children: agrupados.entries.map((entry) {
          final nombreEstudiante = entry.key;
          final registros = entry.value;

          return Card(
            margin: const EdgeInsets.symmetric(vertical: 10),
            elevation: 5,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text("👤 $nombreEstudiante", style: const TextStyle(fontWeight: FontWeight.bold)),
                  Text("📄 Cédula: ${registros.first["cedula"]}"),
                  const Divider(),

                  ...registros.asMap().entries.map((regEntry) {
                    final index = regEntry.key + 1;
                    final SaludMentalModel r = regEntry.value["registro"];

                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text("🧠 Registro $index", style: const TextStyle(fontWeight: FontWeight.bold)),
                        _bloque("Antecedentes de violencia", Icons.family_restroom, [
                          _itemCampo("Violencia Física (Familiar)", r.violenciaFisicaFamiliar, "violencia_fisica_familiar"),
                          _itemCampo("Violencia Física (Escolar)", r.violenciaFisicaEscolar, "violencia_fisica_escolar"),
                          _itemCampo("Violencia Física (Otro)", r.violenciaFisicaOtro, "violencia_fisica_otro"),
                          _itemCampo("Violencia Psicológica (Familiar)", r.violenciaPsicologicaFamiliar, "violencia_psicologica_familiar"),
                          _itemCampo("Violencia Psicológica (Escolar)", r.violenciaPsicologicaEscolar, "violencia_psicologica_escolar"),
                          _itemCampo("Violencia Psicológica (Otro)", r.violenciaPsicologicaOtro, "violencia_psicologica_otro"),
                          _itemCampo("Violencia Sexual (Familiar)", r.violenciaSexualFamiliar, "violencia_sexual_familiar"),
                          _itemCampo("Violencia Sexual (Escolar)", r.violenciaSexualEscolar, "violencia_sexual_escolar"),
                          _itemCampo("Violencia Sexual (Otro)", r.violenciaSexualOtro, "violencia_sexual_otro"),
                        ]),
                        _bloque("Consumo de sustancias", Icons.medication_liquid, [
                          _itemCampo("Alcohol (Pasado)", r.alcoholPasado, "alcohol_pasado"),
                          _itemCampo("Alcohol (Actual)", r.alcoholActual, "alcohol_actual"),
                          _itemCampo("Tabaco (Pasado)", r.tabacoPasado, "tabaco_pasado"),
                          _itemCampo("Tabaco (Actual)", r.tabacoActual, "tabaco_actual"),
                          _itemCampo("Drogas (Pasado)", r.drogasPasado, "drogas_pasado"),
                          _itemCampo("Drogas (Actual)", r.drogasActual, "drogas_actual"),
                        ]),
                        _bloque("Estado emocional", Icons.psychology, [
                          _itemCampo("Ansiedad (Pasada)", r.ansiedadPasada, "ansiedad_pasada"),
                          _itemCampo("Ansiedad (Actual)", r.ansiedadActual, "ansiedad_actual"),
                          _itemCampo("Depresión (Pasada)", r.depresionPasada, "depresion_pasada"),
                          _itemCampo("Depresión (Actual)", r.depresionActual, "depresion_actual"),
                          _itemCampo("Intento de suicidio (Pasado)", r.intentoSuicidioPasado, "intento_suicidio_pasado"),
                          _itemCampo("Intento de suicidio (Actual)", r.intentoSuicidioActual, "intento_suicidio_actual"),
                        ]),
                        const SizedBox(height: 10),
                      ],
                    );
                  }),
                ],
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}
