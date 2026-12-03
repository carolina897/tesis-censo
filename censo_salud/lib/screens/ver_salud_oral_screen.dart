import 'package:flutter/material.dart';
import 'package:censo_salud/models/salud_oral_model.dart';
import 'package:censo_salud/database/salud_oral_db.dart';
import 'package:censo_salud/database/db_helper.dart';

class VerSaludOralScreen extends StatefulWidget {
  const VerSaludOralScreen({super.key});

  @override
  State<VerSaludOralScreen> createState() => _VerSaludOralScreenState();
}

class _VerSaludOralScreenState extends State<VerSaludOralScreen> {
  Map<String, List<Map<String, dynamic>>> agrupados = {};

  @override
  void initState() {
    super.initState();
    _cargarRegistros();
  }

  Future<void> _cargarRegistros() async {
    final db = await DBHelper.database;
    final registros = await SaludOralDB.obtenerTodos();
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Registros de salud oral"),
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
                    final SaludOralModel r = regEntry.value["registro"];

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
                          Text("🦷 Registro $index", style: const TextStyle(fontWeight: FontWeight.bold)),
                          const SizedBox(height: 4),
                          Text("✔️ Sano - Superior: ${r.piezasSanasSuperior}, Inferior: ${r.piezasSanasInferior}"),
                          Text("❌ Cariado - Superior: ${r.piezasCariadasSuperior}, Inferior: ${r.piezasCariadasInferior}"),
                          Text("🛠️ Obturado - Superior: ${r.piezasObturadasSuperior}, Inferior: ${r.piezasObturadasInferior}"),
                          Text("🦷 Perdido - Superior: ${r.piezasPerdidasSuperior}, Inferior: ${r.piezasPerdidasInferior}"),
                          if ((r.extraccionIndicadaSuperior?.isNotEmpty ?? false) || (r.extraccionIndicadaInferior?.isNotEmpty ?? false))
                            Padding(
                              padding: const EdgeInsets.only(top: 4),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  if (r.extraccionIndicadaSuperior != null && r.extraccionIndicadaSuperior!.isNotEmpty)
                                    Text("👉🦷 Extracción sup.: ${r.extraccionIndicadaSuperior}"),
                                  if (r.extraccionIndicadaInferior != null && r.extraccionIndicadaInferior!.isNotEmpty)
                                    Text("👉🦷 Extracción inf.: ${r.extraccionIndicadaInferior}"),
                                ],
                              ),
                            ),
                          Text("📊 Total evaluadas: ${r.totalPiezas}"),
                          Text("⛔ No Aplica: ${r.piezasNoAplica}"),
                          const Divider(),

                          if (r.placaBacteriana)
                            Text("🧼 Presencia de placa bacteriana / Profilaxis (fecha: ${r.fechaPlacaBacteriana ?? 'No registrada'})"),
                          if (r.aplicacionFluor)
                            Text("🧴 Necesita aplicación de Flúor (fecha: ${r.fechaAplicacionFluor ?? 'No registrada'})"),
                          if (r.aplicacionSellantes)
                            Text("🔒 Necesita aplicación de Sellantes (fecha: ${r.fechaAplicacionSellantes ?? 'No registrada'})"),

                          if (r.observaciones != null && r.observaciones!.isNotEmpty)
                            Padding(
                              padding: const EdgeInsets.only(top: 8),
                              child: Text("📝 Observaciones: ${r.observaciones}"),
                            ),
                          if (r.observaciones == null || r.observaciones!.isEmpty)
                            const Text("📝 Observaciones: Sin observaciones"),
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
