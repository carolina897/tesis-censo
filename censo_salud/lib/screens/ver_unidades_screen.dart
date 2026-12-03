import 'package:flutter/material.dart';
import 'package:censo_salud/database/db_helper.dart';

class VerUnidadesScreen extends StatelessWidget {
  const VerUnidadesScreen({super.key});

  Future<List<Map<String, dynamic>>> _obtenerUnidades() async {
    return await DBHelper.obtenerUnidades();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text('Unidades registradas'),
        backgroundColor: const Color(0xFF1565C0),
        foregroundColor: Colors.white,
      ),
      body: FutureBuilder<List<Map<String, dynamic>>>(
        future: _obtenerUnidades(),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }

          if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(child: Text('No hay unidades registradas aún.'));
          }

          final unidades = snapshot.data!;

          return ListView.separated(
            padding: const EdgeInsets.all(16),
            separatorBuilder: (_, __) => const SizedBox(height: 12),
            itemCount: unidades.length,
            itemBuilder: (context, index) {
              final unidad = unidades[index];
              final nombre = unidad['nombre'] ?? '';
              final direccion = unidad['direccion'] ?? '';
              final tipo = unidad['tipo'] ?? '';
              final fecha = unidad['fecha_creacion']?.toString().substring(0, 10) ?? '';

              return Card(
                color: Colors.white,
                elevation: 3,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                child: ListTile(
                  leading: const Icon(Icons.school, color: Color(0xFF1565C0), size: 30),
                  title: Text(nombre, style: const TextStyle(fontWeight: FontWeight.bold)),
                  subtitle: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const SizedBox(height: 4),
                      Text('Dirección: $direccion'),
                      Text('Tipo: $tipo'),
                      Text('Registrado: $fecha'),
                    ],
                  ),
                  isThreeLine: true,
                ),
              );
            },
          );
        },
      ),
    );
  }
}
