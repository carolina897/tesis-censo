import 'package:flutter/material.dart';
import 'package:uuid/uuid.dart';
import 'package:intl/intl.dart';
import 'package:censo_salud/models/higiene_model.dart';
import 'package:censo_salud/database/higiene_db.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'modulo_salud_screen.dart';

class RegistrarHigieneScreen extends StatefulWidget {
  final String encuestaId;
  final String cedulaEstudiante;
  final String nombresEstudiante;

  const RegistrarHigieneScreen({
    super.key,
    required this.encuestaId,
    required this.cedulaEstudiante,
    required this.nombresEstudiante,
  });

  @override
  State<RegistrarHigieneScreen> createState() => _RegistrarHigieneScreenState();
}

class _RegistrarHigieneScreenState extends State<RegistrarHigieneScreen> {
  final _formKey = GlobalKey<FormState>();

  String _sexo = '';
  int _edadAnios = 0;
  int _edadMeses = 0;

  bool _vectores = false;
  final TextEditingController _vectoresController = TextEditingController();

  bool _espacios = false;
  final TextEditingController _espaciosController = TextEditingController();

  bool _manos = false;
  final TextEditingController _manosController = TextEditingController();

  bool _agua = false;
  final TextEditingController _aguaController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _cargarDatosEstudiante();
  }

  Future<void> _cargarDatosEstudiante() async {
    final db = await DBHelper.database;
    final result = await db.query(
      'estudiantes',
      where: 'cedula = ?',
      whereArgs: [widget.cedulaEstudiante],
      limit: 1,
    );

    if (result.isNotEmpty) {
      final estudiante = result.first;
      final sexo = estudiante['sexo']?.toString() ?? '';
      final fechaNacimientoStr = estudiante['fecha_nacimiento']?.toString() ?? '';

      int edadMeses = 0;
      int edadAnios = 0;

      try {
        final fechaNacimiento = DateFormat('yyyy-MM-dd').parse(fechaNacimientoStr);
        final ahora = DateTime.now();
        final diferencia = ahora.difference(fechaNacimiento);
        edadMeses = (diferencia.inDays / 30.44).floor();
        edadAnios = (edadMeses / 12).floor();
        edadMeses = edadMeses % 12;
      } catch (_) {}

      setState(() {
        _sexo = sexo;
        _edadAnios = edadAnios;
        _edadMeses = edadMeses;
      });
    }
  }

  Future<void> _guardar() async {
    if (!_formKey.currentState!.validate()) return;

    final model = HigieneModel(
      id: const Uuid().v4(),
      encuestaId: widget.encuestaId,
      participaRiesgosVectores: _vectores,
      numeroVectores: _vectores ? int.tryParse(_vectoresController.text) : null,
      participaEspaciosSaludables: _espacios,
      numeroEspaciosSaludables: _espacios ? int.tryParse(_espaciosController.text) : null,
      participaLavadoManos: _manos,
      numeroLavadoManos: _manos ? int.tryParse(_manosController.text) : null,
      participaAguaSegura: _agua,
      numeroAguaSegura: _agua ? int.tryParse(_aguaController.text) : null,
    );

    await HigieneDB.insertar(model);

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text("✅ Registro guardado correctamente"), backgroundColor: Colors.green),
    );

    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => ModuloSaludScreen(
          cedulaEstudiante: widget.cedulaEstudiante,
          nombresEstudiante: widget.nombresEstudiante,
          encuestaId: widget.encuestaId,
          tipoEncuesta: 'salud',
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF4F6F9),
      appBar: AppBar(
        title: const Text("Higiene y saneamiento"),
        backgroundColor: const Color(0xFF1565C0),
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Card(
          elevation: 6,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text("Estudiante: ${widget.nombresEstudiante}", style: const TextStyle(fontWeight: FontWeight.bold)),
                  Text("Cédula: ${widget.cedulaEstudiante}"),
                  Text("Sexo: $_sexo"),
                  Text("Edad: $_edadAnios años y $_edadMeses meses"),
                  const SizedBox(height: 24),

                  const Text(
                    "¿EN ESTE PERÍODO ESCOLAR, USTED?:",
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF1565C0),
                    ),
                  ),
                  const SizedBox(height: 16),

                  _buildSwitch(
                      "Ha participado de alguna actividad que promueva la eliminación de riesgos ante la presencia de vectores.",
                      _vectores, (val) {
                    setState(() => _vectores = val);
                  }, _vectoresController),

                  _buildSwitch(
                      "Ha participado de alguna actividad que promueva la generación de espacios saludables como huertos escolares, senderos para caminar, etc.",
                      _espacios, (val) {
                    setState(() => _espacios = val);
                  }, _espaciosController),

                  _buildSwitch(
                      "Ha participado en actividades que fomenten un correcto lavado de manos.",
                      _manos, (val) {
                    setState(() => _manos = val);
                  }, _manosController),

                  _buildSwitch(
                      "Ha participado en talleres o capacitaciones sobre la importancia del consumo de agua segura.",
                      _agua, (val) {
                    setState(() => _agua = val);
                  }, _aguaController),

                  const SizedBox(height: 30),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      icon: const Icon(Icons.save_alt),
                      label: const Text("Guardar registro"),
                      onPressed: _guardar,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF1565C0),
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        elevation: 4,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildSwitch(String label, bool value, void Function(bool) onChanged, TextEditingController controller) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          title: Text(
            label,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
            softWrap: true,
          ),
          value: value,
          onChanged: onChanged,
        ),
        if (value)
          Padding(
            padding: const EdgeInsets.only(bottom: 16),
            child: TextFormField(
              controller: controller,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                labelText: "¿Cuántas veces? (1 a 100)",
                border: OutlineInputBorder(),
                filled: true,
                fillColor: Colors.white,
              ),
              validator: (val) {
                if (!value) return null;
                final num = int.tryParse(val ?? '');
                if (num == null || num < 1 || num > 100) return "Ingrese un número entre 1 y 100";
                return null;
              },
            ),
          )
        else
          const SizedBox(height: 16),
      ],
    );
  }
}
