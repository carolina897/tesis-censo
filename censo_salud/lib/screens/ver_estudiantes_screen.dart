import 'package:flutter/material.dart';
import 'package:censo_salud/database/estudiante_db.dart';
import 'package:censo_salud/models/estudiante_model.dart';

class VerEstudiantesScreen extends StatefulWidget {
  const VerEstudiantesScreen({super.key});

  @override
  State<VerEstudiantesScreen> createState() => _VerEstudiantesScreenState();
}

class _VerEstudiantesScreenState extends State<VerEstudiantesScreen> {
  List<EstudianteModel> estudiantes = [];

  @override
  void initState() {
    super.initState();
    _cargarEstudiantes();
  }

  Future<void> _cargarEstudiantes() async {
    final data = await EstudianteDB.obtenerTodos();
    setState(() {
      estudiantes = data;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Estudiantes registrados")),
      backgroundColor: Colors.grey[100],
      body: estudiantes.isEmpty
          ? const Center(child: Text("No hay estudiantes registrados"))
          : ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: estudiantes.length,
        itemBuilder: (context, index) {
          final est = estudiantes[index];
          return Container(
            margin: const EdgeInsets.only(bottom: 16),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              boxShadow: const [
                BoxShadow(
                  color: Colors.black12,
                  blurRadius: 6,
                  offset: Offset(2, 2),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  "${est.nombres} ${est.apellidos}",
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                _buildInfoRow(Icons.badge, "Cédula", est.cedula),
                _buildInfoRow(Icons.school, "Unidad educativa", est.unidadNombre),
                _buildInfoRow(Icons.code, "UUID unidad", est.unidadId),
                _buildInfoRow(Icons.calendar_today, "Fecha nacimiento", est.fechaNacimiento),
                _buildInfoRow(Icons.male, "Sexo", est.sexo),
                _buildInfoRow(Icons.accessibility, "Discapacidad", est.discapacidad),
                _buildInfoRow(Icons.healing, "Alergias", est.alergias),
                _buildInfoRow(Icons.warning, "Tipo de alergia", est.tipoAlergia),
                _buildInfoRow(Icons.person, "Representante", est.representanteNombre),
                _buildInfoRow(Icons.phone, "Tel. representante", est.representanteTelefono),
                _buildInfoRow(Icons.group, "Parentesco representante", est.parentescoRepresentante),
                _buildInfoRow(Icons.location_on, "Comunidad", est.comunidadResidencia),
                _buildInfoRow(Icons.verified_user, "¿Tiene seguro?", est.poseeSeguro),
                _buildInfoRow(Icons.medical_services, "Tipo de seguro", est.tipoSeguro),
                _buildInfoRow(Icons.grade, "Grado y paralelo", est.gradoParalelo),
                _buildInfoRow(Icons.calendar_month, "Fecha registro", est.fechaRegistro),
                _buildInfoRow(Icons.person_outline, "Profesor", est.profesorNombre),
                _buildInfoRow(Icons.assignment_ind, "Cédula profesor", est.profesorCedula),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 18, color: Colors.grey[700]),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              "$label: $value",
              style: const TextStyle(fontSize: 14),
            ),
          ),
        ],
      ),
    );
  }
}
