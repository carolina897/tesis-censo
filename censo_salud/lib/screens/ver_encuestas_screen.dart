import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:censo_salud/database/encuesta_db.dart';
import 'package:censo_salud/models/encuesta_model.dart';

class VerEncuestasScreen extends StatefulWidget {
  const VerEncuestasScreen({super.key});

  @override
  State<VerEncuestasScreen> createState() => _VerEncuestasScreenState();
}

class _VerEncuestasScreenState extends State<VerEncuestasScreen> {
  List<EncuestaModel> _encuestas = [];

  @override
  void initState() {
    super.initState();
    _cargarEncuestas();
  }

  // Cargar las encuestas desde la base de datos local
  Future<void> _cargarEncuestas() async {
    final encuestas = await EncuestaDB.obtenerTodas();

    // Imprimir la cantidad de encuestas encontradas
    print("📋 Encuestas encontradas: ${encuestas.length}");

    setState(() {
      _encuestas = encuestas;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text('Encuestas Registradas'),
        backgroundColor: const Color(0xFF1565C0),
        foregroundColor: Colors.white,
      ),
      body: _encuestas.isEmpty
          ? const Center(
        child: Text("No hay encuestas registradas"),
      )
          : ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _encuestas.length,
        itemBuilder: (context, index) {
          final encuesta = _encuestas[index];
          final fecha = DateFormat('yyyy-MM-dd – kk:mm')
              .format(DateTime.parse(encuesta.fecha));

          return Card(
            margin: const EdgeInsets.only(bottom: 16),
            elevation: 4,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
            ),
            child: ListTile(
              contentPadding: const EdgeInsets.all(16),
              title: Text(
                "Cédula del estudiante: ${encuesta.cedulaEstudiante}",
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
              subtitle: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const SizedBox(height: 6),
                  Text("Tipo de encuesta: ${encuesta.tipoEncuesta}"),
                  Text("Fecha: $fecha"),
                  Text("Registrado por: ${encuesta.usuarioId}"),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
