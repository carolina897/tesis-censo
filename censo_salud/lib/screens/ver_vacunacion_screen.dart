import 'package:flutter/material.dart';
import 'package:censo_salud/models/vacunacion_model.dart';
import 'package:censo_salud/models/registro_campania_model.dart';
import 'package:censo_salud/models/campania_model.dart';
import 'package:censo_salud/database/vacunacion_db.dart';
import 'package:censo_salud/database/registro_campania_db.dart';
import 'package:censo_salud/database/campania_db.dart';
import 'package:censo_salud/database/db_helper.dart';

class VerVacunacionScreen extends StatefulWidget {
  const VerVacunacionScreen({super.key});

  @override
  State<VerVacunacionScreen> createState() => _VerVacunacionScreenState();
}

class _VerVacunacionScreenState extends State<VerVacunacionScreen> {
  Map<String, List<Map<String, dynamic>>> agrupados = {};
  List<CampaniaModel> _campanias = [];

  @override
  void initState() {
    super.initState();
    _cargarRegistrosAgrupados();
  }

  Future<void> _cargarRegistrosAgrupados() async {
    final db = await DBHelper.database;

    final vacunas = await VacunacionDB.obtenerTodos();
    final registrosCampania = await RegistroCampaniaDB.obtenerTodos();
    final campanias = await CampaniaDB.obtenerTodas();
    final encuestas = await db.query('encuestas');
    final estudiantes = await db.query('estudiantes');

    setState(() {
      _campanias = campanias;
    });

    Map<String, String> cedulaPorEncuesta = {
      for (var e in encuestas) e['id'] as String: e['cedula_estudiante'] as String
    };

    Map<String, Map<String, dynamic>> estudiantePorCedula = {
      for (var est in estudiantes) est['cedula'] as String: est
    };

    Map<String, List<Map<String, dynamic>>> temp = {};

    for (var v in vacunas) {
      final cedula = cedulaPorEncuesta[v.encuestaId];
      final estudiante = estudiantePorCedula[cedula ?? ''];

      if (cedula != null && estudiante != null) {
        final nombreCompleto = '${estudiante["nombres"]} ${estudiante["apellidos"]}';
        temp[nombreCompleto] = temp[nombreCompleto] ?? [];

        temp[nombreCompleto]!.add({
          "cedula": cedula,
          "tipo": "vacuna",
          "registro": v,
        });
      }
    }

    for (var r in registrosCampania) {
      final cedula = cedulaPorEncuesta[r.encuestaId];
      final estudiante = estudiantePorCedula[cedula ?? ''];

      if (cedula != null && estudiante != null) {
        final nombreCompleto = '${estudiante["nombres"]} ${estudiante["apellidos"]}';
        temp[nombreCompleto] = temp[nombreCompleto] ?? [];

        temp[nombreCompleto]!.add({
          "cedula": cedula,
          "tipo": "campania",
          "registro": r,
        });
      }
    }

    setState(() => agrupados = temp);
  }

  String _nombreCampania(String id) {
    final campania = _campanias.firstWhere(
          (c) => c.id == id,
      orElse: () => CampaniaModel(
        id: '',
        nombre: 'Desconocida',
        vacuna: '',
        edadDesdeAnios: 0,
        edadHastaAnios: 0,
        createdAt: '',
      ),
    );
    return campania.nombre;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Registros de Vacunación"),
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
                  ...registros.map((data) {
                    if (data['tipo'] == 'vacuna') {
                      final VacunacionModel v = data['registro'];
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
                            const Text("💉 Vacuna colocada", style: TextStyle(fontWeight: FontWeight.bold)),
                            Text("Vacuna: ${v.vacuna}"),
                            Text("Fecha: ${v.fechaVacunacion}"),
                            Text("Tipo: ${v.tipo}"),
                            Text("Estado: ${v.estado}"),
                            if (v.estado == 'No Aplica' && (v.observacion?.isNotEmpty ?? false))
                              Text("Observación: ${v.observacion}"),
                          ],
                        ),
                      );
                    } else {
                      final RegistroCampaniaModel r = data['registro'];
                      return Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.orange[50],
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: Colors.orange.shade300),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text("📋 Campaña de vacunación", style: TextStyle(fontWeight: FontWeight.bold, color: Colors.deepOrange)),
                            Text("Campaña: ${_nombreCampania(r.campaniaId)}"),
                            Text("Fecha: ${r.fechaVacunacion}"),
                            const Text("Tipo: Campaña"),
                            const Text("Estado: Aplicada"),
                          ],
                        ),
                      );
                    }
                  }).toList(),
                ],
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}
