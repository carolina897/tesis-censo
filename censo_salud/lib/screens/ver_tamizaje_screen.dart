import 'package:flutter/material.dart';
import 'package:censo_salud/models/tamizaje_visual_model.dart';
import 'package:censo_salud/database/tamizaje_visual_db.dart';
import 'package:censo_salud/database/db_helper.dart';

class VerTamizajeScreen extends StatefulWidget {
  const VerTamizajeScreen({super.key});

  @override
  State<VerTamizajeScreen> createState() => _VerTamizajeScreenState();
}

class _VerTamizajeScreenState extends State<VerTamizajeScreen> {
  Map<String, List<Map<String, dynamic>>> agrupados = {};

  @override
  void initState() {
    super.initState();
    _cargarRegistros();
  }

  Future<void> _cargarRegistros() async {
    final db = await DBHelper.database;
    final tamizajes = await TamizajeVisualDB.obtenerTodos();
    final encuestas = await db.query('encuestas');
    final estudiantes = await db.query('estudiantes');

    Map<String, String> cedulaPorEncuesta = {
      for (var e in encuestas) e['id'] as String: e['cedula_estudiante'] as String
    };

    Map<String, Map<String, dynamic>> estudiantePorCedula = {
      for (var est in estudiantes) est['cedula'] as String: est
    };

    Map<String, List<Map<String, dynamic>>> temp = {};

    for (var t in tamizajes) {
      final cedula = cedulaPorEncuesta[t.encuestaId];
      final estudiante = estudiantePorCedula[cedula ?? ''];

      if (cedula != null && estudiante != null) {
        final nombreCompleto = '${estudiante["nombres"]} ${estudiante["apellidos"]}';
        temp[nombreCompleto] = temp[nombreCompleto] ?? [];

        temp[nombreCompleto]!.add({
          "cedula": cedula,
          "tamizaje": t,
        });
      }
    }

    setState(() => agrupados = temp);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Registros de tamizaje visual"),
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
            elevation: 6,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text("👤 $nombreEstudiante", style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  Text("📄 Cédula: ${registros.first["cedula"]}"),
                  const SizedBox(height: 12),
                  ...registros.asMap().entries.map((regEntry) {
                    final index = regEntry.key + 1;
                    final TamizajeVisualModel t = regEntry.value["tamizaje"];
                    final colorSin = t.resultadoSinLentes == "SIN ERROR DE REFRACCIÓN" ? Colors.green : Colors.red;
                    final colorCon = (t.resultadoConLentes ?? '') == "SIN ERROR DE REFRACCIÓN" ? Colors.green : Colors.red;

                    return Container(
                      margin: const EdgeInsets.only(bottom: 12),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.grey[100],
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.grey.shade300),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text("📌 Registro $index", style: const TextStyle(fontWeight: FontWeight.bold)),
                          const SizedBox(height: 4),
                          Text("👁️ Sin lentes: OI ${t.ojoIzquierdoSinLentes} | OD ${t.ojoDerechoSinLentes}"),
                          Text("👓 Con lentes: OI ${t.ojoIzquierdoConLentes ?? '—'} | OD ${t.ojoDerechoConLentes ?? '—'}"),
                          const SizedBox(height: 4),
                          Text("🧾 Resultado sin lentes: ${t.resultadoSinLentes}", style: TextStyle(color: colorSin)),
                          Text("🧾 Resultado con lentes: ${t.resultadoConLentes ?? 'No aplica'}", style: TextStyle(color: t.resultadoConLentes != null ? colorCon : Colors.grey)),
                        ],
                      ),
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
