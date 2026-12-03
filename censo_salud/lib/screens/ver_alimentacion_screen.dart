import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:censo_salud/models/alimentacion_model.dart';
import 'package:censo_salud/database/alimentacion_db.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/services/json_nutricion_service.dart';

class VerAlimentacionScreen extends StatefulWidget {
  const VerAlimentacionScreen({super.key});

  @override
  State<VerAlimentacionScreen> createState() => _VerAlimentacionScreenState();
}

class _VerAlimentacionScreenState extends State<VerAlimentacionScreen> {
  Map<String, List<Map<String, dynamic>>> agrupados = {};

  @override
  void initState() {
    super.initState();
    _cargarRegistrosAgrupados();
    JsonNutricionService.cargarTablas();
  }

  Future<void> _cargarRegistrosAgrupados() async {
    final db = await DBHelper.database;
    final registros = await AlimentacionDB.obtenerTodos();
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

  Future<void> _mostrarDialogoEditar(AlimentacionModel registro, String cedulaEstudiante) async {
    final pesoController = TextEditingController(text: registro.peso.toString());
    final tallaController = TextEditingController(text: registro.talla.toString());

    await showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text("Editar peso y talla"),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextFormField(
              controller: pesoController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: "Peso (kg)"),
            ),
            TextFormField(
              controller: tallaController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: "Talla (m)"),
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text("Cancelar")),
          ElevatedButton(
            onPressed: () async {
              final nuevoPeso = double.tryParse(pesoController.text) ?? 0;
              final nuevaTalla = double.tryParse(tallaController.text) ?? 1;
              final nuevoImc = nuevoPeso / (nuevaTalla * nuevaTalla);

              final db = await DBHelper.database;
              final estudiante = await db.query(
                'estudiantes',
                where: 'cedula = ?',
                whereArgs: [cedulaEstudiante],
                limit: 1,
              );

              if (estudiante.isNotEmpty) {
                final sexo = estudiante[0]['sexo']?.toString().toLowerCase().trim() ?? '';
                final fechaNacimientoStr = estudiante[0]['fecha_nacimiento']?.toString() ?? '';
                int edadMeses = 0;

                try {
                  final fechaNacimiento = DateFormat('yyyy-MM-dd').parse(fechaNacimientoStr);
                  final ahora = DateTime.now();
                  final diferencia = ahora.difference(fechaNacimiento);
                  edadMeses = (diferencia.inDays / 30.44).floor();
                } catch (_) {}

                final estadoImc = JsonNutricionService.clasificarIMC(sexo, edadMeses, nuevoImc);
                final pesoEdad = JsonNutricionService.clasificarPeso(sexo, edadMeses, nuevoPeso);
                final tallaEdad = JsonNutricionService.clasificarTalla(sexo, edadMeses, nuevaTalla * 100);

                final actualizado = registro.copyWith(
                  peso: nuevoPeso,
                  talla: nuevaTalla,
                  imc: nuevoImc,
                  estadoImc: estadoImc,
                  pesoParaEdad: pesoEdad,
                  tallaParaEdad: tallaEdad,
                );

                await AlimentacionDB.actualizar(actualizado);
                Navigator.pop(context);
                _cargarRegistrosAgrupados();
              }
            },
            child: const Text("Guardar"),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Registros de alimentación"),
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
                    final AlimentacionModel r = regEntry.value["registro"];
                    final String cedula = regEntry.value["cedula"];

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
                          Text("🍎 Registro $index", style: const TextStyle(fontWeight: FontWeight.bold)),
                          const SizedBox(height: 4),
                          Text("IMC: ${r.imc.toStringAsFixed(2)}"),
                          Text("Peso: ${r.peso} kg"),
                          Text("Talla: ${r.talla} m"),
                          Text("Estado IMC: ${r.estadoImc}"),
                          Text("Peso para Edad: ${r.pesoParaEdad}"),
                          Text("Talla para Edad: ${r.tallaParaEdad}"),
                          const SizedBox(height: 8),
                          Align(
                            alignment: Alignment.centerRight,
                            child: TextButton.icon(
                              icon: const Icon(Icons.edit, color: Colors.blueAccent),
                              label: const Text("Editar"),
                              onPressed: () => _mostrarDialogoEditar(r, cedula),
                            ),
                          )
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
