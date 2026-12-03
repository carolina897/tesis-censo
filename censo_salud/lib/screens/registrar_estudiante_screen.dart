import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:censo_salud/database/estudiante_db.dart';
import 'package:censo_salud/models/estudiante_model.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/database/estudiante_precargado_db.dart';
import 'package:censo_salud/models/estudiante_precargado_model.dart';
import 'package:censo_salud/dashboard_page.dart';

class RegistrarEstudianteScreen extends StatefulWidget {
  @override
  State<RegistrarEstudianteScreen> createState() => _RegistrarEstudianteScreenState();
}

class _RegistrarEstudianteScreenState extends State<RegistrarEstudianteScreen> {
  final _formKey = GlobalKey<FormState>();

  final TextEditingController _cedulaController = TextEditingController();
  final TextEditingController _nombresController = TextEditingController();
  final TextEditingController _apellidosController = TextEditingController();
  final TextEditingController _fechaController = TextEditingController();
  final TextEditingController _sexoController = TextEditingController();
  final TextEditingController _discapacidadController = TextEditingController();
  final TextEditingController _alergiasController = TextEditingController();
  final TextEditingController _tipoAlergiaController = TextEditingController();
  final TextEditingController _representanteNombreController = TextEditingController();
  final TextEditingController _representanteTelefonoController = TextEditingController();
  final TextEditingController _parentescoController = TextEditingController();
  final TextEditingController _comunidadController = TextEditingController();
  final TextEditingController _poseeSeguroController = TextEditingController();
  final TextEditingController _tipoSeguroController = TextEditingController();
  final TextEditingController _gradoParaleloController = TextEditingController();
  final TextEditingController _profesorNombreController = TextEditingController();
  final TextEditingController _profesorCedulaController = TextEditingController();

  String? unidadId;
  String? unidadNombre;
  bool _camposAutocompletados = false;

  List<Map<String, dynamic>> _unidadesEducativas = [];

  @override
  void initState() {
    super.initState();
    _cargarUnidadesEducativas();
    _cedulaController.clear();
    _camposAutocompletados = false;
  }

  Future<void> _cargarUnidadesEducativas() async {
    final unidades = await DBHelper.obtenerUnidades();
    setState(() {
      _unidadesEducativas = unidades;
    });
  }

  Future<void> _buscarEstudiantePrecargado(String value) async {
    // Verificar que la longitud esté entre 10 y 20
    if (value.length >= 2 && value.length <= 20) {
      // Buscar el estudiante en la base de datos
      final estudiante = await EstudiantePrecargadoDB.buscarPorCedula(value);

      if (estudiante != null) {
        // Si se encuentra, autocompletar los campos
        setState(() {
          _nombresController.text = estudiante.nombres;
          _apellidosController.text = estudiante.apellidos;

          // Formatear fecha a YYYY-MM-DD
          if (estudiante.fechaNacimiento != null && estudiante.fechaNacimiento.contains('T')) {
            _fechaController.text = estudiante.fechaNacimiento.split('T')[0];
          } else {
            _fechaController.text = estudiante.fechaNacimiento ?? '';
          }

          _sexoController.text = estudiante.sexo ?? '';
          _discapacidadController.text = estudiante.discapacidad ? 'SI' : 'NO';
          _alergiasController.text = estudiante.alergias ?? '';
          _tipoAlergiaController.text = estudiante.tipoAlergia ?? '';
          _representanteNombreController.text = estudiante.nombreRepresentante ?? '';
          _representanteTelefonoController.text = estudiante.telefonoRepresentante ?? '';
          _parentescoController.text = estudiante.parentescoRepresentante ?? '';
          _comunidadController.text = estudiante.comunidadResidencia ?? '';
          _poseeSeguroController.text = estudiante.poseeSeguro ?? '';
          _tipoSeguroController.text = estudiante.tipoSeguro ?? '';
          _gradoParaleloController.text = estudiante.gradoParalelo ?? '';
          _profesorNombreController.text = estudiante.profesorNombre ?? '';
          _profesorCedulaController.text = estudiante.profesorCedula ?? '';
          _camposAutocompletados = true;
        });
      }
    }
  }


  Future<void> _guardarEstudiante() async {
    if (!_formKey.currentState!.validate() || unidadId == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Completa todos los campos obligatorios"), backgroundColor: Colors.red),
      );
      return;
    }

    final fechaActual = DateFormat('yyyy-MM-dd HH:mm:ss').format(DateTime.now());

    final estudiante = EstudianteModel(
      cedula: _cedulaController.text.trim(),
      unidadId: unidadId!,
      unidadNombre: unidadNombre ?? '',
      nombres: _nombresController.text.trim(),
      apellidos: _apellidosController.text.trim(),
      fechaNacimiento: _fechaController.text.trim(), // Ya está en formato YYYY-MM-DD
      sexo: _sexoController.text.trim(),
      discapacidad: _discapacidadController.text.trim(),
      alergias: _alergiasController.text.trim(),
      tipoAlergia: _tipoAlergiaController.text.trim(),
      representanteNombre: _representanteNombreController.text.trim(),
      representanteTelefono: _representanteTelefonoController.text.trim(),
      parentescoRepresentante: _parentescoController.text.trim(),
      comunidadResidencia: _comunidadController.text.trim(),
      poseeSeguro: _poseeSeguroController.text.trim(),
      tipoSeguro: _tipoSeguroController.text.trim(),
      gradoParalelo: _gradoParaleloController.text.trim(),
      profesorNombre: _profesorNombreController.text.trim(),
      profesorCedula: _profesorCedulaController.text.trim(),
      fechaRegistro: fechaActual,
    );

    await EstudianteDB.insertarEstudiante(estudiante);

    // Limpiar datos inmediatamente
    _formKey.currentState!.reset();
    _cedulaController.clear();
    _nombresController.clear();
    _apellidosController.clear();
    _fechaController.clear();
    _sexoController.clear();
    _discapacidadController.clear();
    _alergiasController.clear();
    _tipoAlergiaController.clear();
    _representanteNombreController.clear();
    _representanteTelefonoController.clear();
    _parentescoController.clear();
    _comunidadController.clear();
    _poseeSeguroController.clear();
    _tipoSeguroController.clear();
    _gradoParaleloController.clear();
    _profesorNombreController.clear();
    _profesorCedulaController.clear();
    setState(() {
      unidadId = null;
      unidadNombre = null;
      _camposAutocompletados = false;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text("✅ Estudiante guardado correctamente"), backgroundColor: Colors.green),
    );

    await Future.delayed(const Duration(milliseconds: 1000));

    Navigator.pushReplacement(
      context,
      MaterialPageRoute(builder: (context) => const DashboardPage()),
    );
  }

  @override
  void dispose() {
    _cedulaController.dispose();
    _nombresController.dispose();
    _apellidosController.dispose();
    _fechaController.dispose();
    _sexoController.dispose();
    _discapacidadController.dispose();
    _alergiasController.dispose();
    _tipoAlergiaController.dispose();
    _representanteNombreController.dispose();
    _representanteTelefonoController.dispose();
    _parentescoController.dispose();
    _comunidadController.dispose();
    _poseeSeguroController.dispose();
    _tipoSeguroController.dispose();
    _gradoParaleloController.dispose();
    _profesorNombreController.dispose();
    _profesorCedulaController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Registrar estudiante")),
      backgroundColor: Colors.grey[100],
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            children: [
              _buildTextField(controller: _cedulaController, label: 'Cédula', onChanged: _buscarEstudiantePrecargado, validator: true),
              _buildTextField(controller: _nombresController, label: 'Nombres', validator: true),
              _buildTextField(controller: _apellidosController, label: 'Apellidos', validator: true),
              _buildFechaField(),
              _buildTextField(controller: _sexoController, label: 'Sexo', validator: true),
              _buildTextField(controller: _discapacidadController, label: 'Discapacidad'),
              _buildTextField(controller: _alergiasController, label: 'Alergias'),
              _buildTextField(controller: _tipoAlergiaController, label: 'Tipo de alergia'),
              _buildTextField(controller: _representanteNombreController, label: 'Nombre del representante', validator: true),
              _buildTextField(controller: _representanteTelefonoController, label: 'Teléfono del representante', validator: true),
              _buildTextField(controller: _parentescoController, label: 'Parentesco del representante'),
              _buildTextField(controller: _comunidadController, label: 'Comunidad de residencia', validator: true),
              _buildTextField(controller: _poseeSeguroController, label: '¿Posee seguro?', validator: true),
              _buildTextField(controller: _tipoSeguroController, label: 'Tipo de seguro'),
              _buildTextField(controller: _gradoParaleloController, label: 'Grado y paralelo'),
              _buildTextField(controller: _profesorNombreController, label: 'Nombre del profesor', validator: true),
              _buildTextField(controller: _profesorCedulaController, label: 'Cédula del profesor', validator: true),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                decoration: _inputDecoration('Unidad educativa'),
                isExpanded: true,
                dropdownColor: Colors.white,
                items: _unidadesEducativas.map((unidad) {
                  final nombre = unidad['nombre']?.toString() ?? 'Sin nombre';
                  final id = unidad['id'].toString();
                  return DropdownMenuItem<String>(
                    value: id,
                    child: Text(
                      nombre,
                      style: const TextStyle(color: Colors.black),
                      overflow: TextOverflow.ellipsis,
                      maxLines: 1,
                    ),
                  );
                }).toList(),
                value: _unidadesEducativas.any((u) => u['id'] == unidadId) ? unidadId : null,
                onChanged: (value) {
                  final selected = _unidadesEducativas.firstWhere((u) => u['id'] == value);
                  setState(() {
                    unidadId = selected['id'];
                    unidadNombre = selected['nombre'];
                  });
                },
                validator: (value) => value == null ? 'Seleccione una unidad educativa' : null,
              ),
              const SizedBox(height: 30),
              ElevatedButton(
                onPressed: _guardarEstudiante,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.blue,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(30)),
                  elevation: 5,
                ),
                child: const Text("Guardar estudiante", style: TextStyle(fontSize: 16)),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    bool validator = false,
    Function(String)? onChanged,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: TextFormField(
        controller: controller,
        decoration: _inputDecoration(label),
        onChanged: onChanged,
        validator: validator ? (value) => value == null || value.isEmpty ? 'Campo requerido' : null : null,
      ),
    );
  }

  Widget _buildFechaField() {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: TextFormField(
        controller: _fechaController,
        readOnly: true,
        decoration: _inputDecoration('Fecha de nacimiento').copyWith(
          suffixIcon: const Icon(Icons.calendar_today),
        ),
        onTap: () async {
          final DateTime? picked = await showDatePicker(
            context: context,
            initialDate: DateTime(2010),
            firstDate: DateTime(2000),
            lastDate: DateTime(2100),
            locale: const Locale('es', 'ES'),
          );
          if (picked != null) {
            // SOLUCIÓN: Formatear solo como fecha, sin hora
            final formatted = DateFormat('yyyy-MM-dd').format(picked);
            _fechaController.text = formatted;
          }
        },
        validator: (value) => value == null || value.isEmpty ? 'Seleccione la fecha' : null,
      ),
    );
  }

  InputDecoration _inputDecoration(String label) {
    return InputDecoration(
      labelText: label,
      filled: true,
      fillColor: Colors.white,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
    );
  }
}