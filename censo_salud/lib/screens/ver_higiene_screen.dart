import 'package:flutter/material.dart';
import 'package:censo_salud/models/higiene_model.dart';
import 'package:censo_salud/database/higiene_db.dart';
import 'package:censo_salud/database/db_helper.dart';

class VerHigieneScreen extends StatefulWidget {
  const VerHigieneScreen({super.key});

  @override
  State<VerHigieneScreen> createState() => _VerHigieneScreenState();
}

class _VerHigieneScreenState extends State<VerHigieneScreen> {
  Map<String, List<Map<String, dynamic>>> agrupados = {};

  @override
  void initState() {
    super.initState();
    _cargarRegistros();
  }

  Future<void> _cargarRegistros() async {
    final db = await DBHelper.database;
    final registros = await HigieneDB.obtenerTodos();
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

  Widget _itemPregunta(String pregunta, bool valor, int? numero) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            pregunta,
            style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
          ),
          Row(
            children: [
              Text(
                valor ? "✅ Sí" : "❌ No",
                style: TextStyle(
                  color: valor ? Colors.green : Colors.red,
                  fontWeight: FontWeight.bold,
                ),
              ),
              if (valor && numero != null) ...[
                const SizedBox(width: 8),
                Text("(${numero.toString()} veces)", style: const TextStyle(color: Colors.black54)),
              ]
            ],
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Registros de Higiene y Saneamiento"),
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
                  const Divider(height: 20),
                  ...registros.asMap().entries.map((regEntry) {
                    final index = regEntry.key + 1;
                    final HigieneModel r = regEntry.value["registro"];

                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text("🧼 Registro $index", style: const TextStyle(fontWeight: FontWeight.bold)),
                        const SizedBox(height: 6),
                        const Text(
                          "¿EN ESTE PERÍODO ESCOLAR, USTED?:",
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFF1565C0),
                          ),
                        ),
                        const SizedBox(height: 10),
                        _itemPregunta(
                          "Ha participado en actividades que promuevan la eliminación de riesgos ante la presencia de vectores.",
                          r.participaRiesgosVectores,
                          r.numeroVectores,
                        ),
                        _itemPregunta(
                          "Ha participado en actividades que promuevan la generación de espacios saludables como huertos escolares, senderos para caminar, etc.",
                          r.participaEspaciosSaludables,
                          r.numeroEspaciosSaludables,
                        ),
                        _itemPregunta(
                          "Ha participado en actividades que fomenten el correcto lavado de manos.",
                          r.participaLavadoManos,
                          r.numeroLavadoManos,
                        ),
                        _itemPregunta(
                          "Ha participado en talleres o capacitaciones sobre la importancia del consumo de agua segura.",
                          r.participaAguaSegura,
                          r.numeroAguaSegura,
                        ),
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
