import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:uuid/uuid.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/database/vacunacion_db.dart';
import 'package:censo_salud/database/campania_db.dart';
import 'package:censo_salud/models/vacunacion_model.dart';
import 'package:censo_salud/models/campania_model.dart';
import 'package:censo_salud/screens/registrar_campania_screen.dart';
import 'package:censo_salud/screens/modulo_salud_screen.dart';

class RegistrarVacunacionScreen extends StatefulWidget {
  final String encuestaId;
  final String cedulaEstudiante;
  final String nombresEstudiante;

  const RegistrarVacunacionScreen({
    super.key,
    required this.encuestaId,
    required this.cedulaEstudiante,
    required this.nombresEstudiante,
  });

  @override
  State<RegistrarVacunacionScreen> createState() => _RegistrarVacunacionScreenState();
}

class _RegistrarVacunacionScreenState extends State<RegistrarVacunacionScreen> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _observacionController = TextEditingController();

  String? _vacunaSeleccionada;
  String? _tipoSeleccionado;
  String? _estadoSeleccionado;
  DateTime? _fechaVacunacion;

  String _sexo = '';
  int _edadAnios = 0;
  int _edadMeses = 0;
  int _edadDias = 0;

  bool _calificaParaCampania = false;
  bool _formBloqueado = false;
  bool _guardando = false;
  List<CampaniaModel> _campaniasDisponibles = [];

  List<String> tipos = ['Esquema Regular de Vacunas', 'Campaña de vacunación'];
  List<String> estados = ['Colocada', 'Pendiente', 'No Aplica'];
  List<String> vacunasDisponibles = [];

  @override
  void initState() {
    super.initState();
    _cargarDatosEstudiante().then((_) {
      if (_vacunaSeleccionada == 'Sin vacuna asignada') {
        _verificarCampania();
      }
    });
  }

  Future<void> _cargarDatosEstudiante() async {
    final db = await DBHelper.database;
    final estudianteResult = await db.query(
      'estudiantes',
      where: 'cedula = ?',
      whereArgs: [widget.cedulaEstudiante],
      limit: 1,
    );

    if (estudianteResult.isNotEmpty) {
      final estudiante = estudianteResult.first;
      final sexo = estudiante['sexo']?.toString() ?? '';
      final fechaNacimientoStr = estudiante['fecha_nacimiento']?.toString() ?? '';

      try {
        final fechaNacimiento = DateFormat('yyyy-MM-dd').parse(fechaNacimientoStr);
        final ahora = DateTime.now();
        final diferencia = ahora.difference(fechaNacimiento);
        final edadDias = diferencia.inDays;
        final edadAnios = (edadDias / 365.25).floor();
        final edadMeses = ((edadDias % 365.25) / 30.44).floor();
        final edadRestanteDias = edadDias - (edadAnios * 365) - (edadMeses * 30);

        final disponibles = _obtenerVacunasPorEdad(edadAnios, edadMeses, edadRestanteDias);

        setState(() {
          _sexo = sexo;
          _edadAnios = edadAnios;
          _edadMeses = edadMeses;
          _edadDias = edadRestanteDias;
          vacunasDisponibles = disponibles;

          if (vacunasDisponibles.isEmpty) {
            _vacunaSeleccionada = 'Sin vacuna asignada';
            _tipoSeleccionado = 'No Aplica';
            _estadoSeleccionado = 'No Aplica';
          }
        });
      } catch (_) {}
    }
  }

  List<String> _obtenerVacunasPorEdad(int anios, int meses, int dias) {
    List<String> vacunas = [];
    if (anios == 5 && meses == 11 && dias <= 29) vacunas.addAll(['DT', 'OPV']);
    if (anios == 6 && meses == 11 && dias <= 29) vacunas.add('SRP2');
    if (anios == 9) vacunas.add('HPV primera dosis');
    if (anios == 10) vacunas.add('HPV segunda dosis');
    return vacunas;
  }

  Future<void> _guardar() async {
    if (!_formKey.currentState!.validate()) return;

    // Mostrar diálogo de confirmación
    final bool confirmado = await showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text("Confirmar registro"),
          content: Text(
            _vacunaSeleccionada == 'Sin vacuna asignada'
                ? "⚠️ No hay vacunas asignadas para esta edad. ¿Está seguro de guardar este registro?"
                : "¿Está seguro de guardar el registro de vacunación para ${_vacunaSeleccionada}?",
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(context).pop(false),
              child: const Text("Cancelar"),
            ),
            TextButton(
              onPressed: () => Navigator.of(context).pop(true),
              child: const Text("Sí, guardar"),
            ),
          ],
        );
      },
    ) ?? false;

    if (!confirmado) return; // Si canceló, no guardar

    setState(() {
      _guardando = true;
    });

    final vacunacion = VacunacionModel(
      id: const Uuid().v4(),
      encuestaId: widget.encuestaId,
      vacuna: _vacunaSeleccionada ?? 'Sin vacuna asignada',
      fechaVacunacion: _fechaVacunacion != null
          ? DateFormat('yyyy-MM-dd').format(_fechaVacunacion!)
          : '',
      tipo: _tipoSeleccionado ?? 'No Aplica',
      estado: _estadoSeleccionado ?? 'No Aplica',
      observacion: _estadoSeleccionado == 'No Aplica'
          ? _observacionController.text.trim()
          : null,
    );

    try {
      await VacunacionDB.insertar(vacunacion);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text("✅ Registro guardado exitosamente"),
            backgroundColor: Colors.green,
          ),
        );
      }
      await _verificarCampania();
    } catch (e) {
      print("❌ Error al guardar vacunación: $e");
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text("❌ Error al guardar el registro"),
            backgroundColor: Colors.red,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _guardando = false;
        });
      }
    }
  }

  Future<void> _verificarCampania() async {
    final db = await DBHelper.database;
    final registrosPrevios = await db.query(
      'registro_campania',
      where: 'encuesta_id = ?',
      whereArgs: [widget.encuestaId],
    );
    final idsRegistrados = registrosPrevios.map((e) => e['campania_id']).toSet();

    final todasLasCampanias = await CampaniaDB.obtenerTodas();
    final List<CampaniaModel> aplicables = todasLasCampanias.where((campania) {
      return campania.edadDesdeAnios <= _edadAnios &&
          _edadAnios <= campania.edadHastaAnios &&
          !idsRegistrados.contains(campania.id);
    }).toList();

    if (aplicables.isNotEmpty) {
      setState(() {
        _calificaParaCampania = true;
        _campaniasDisponibles = aplicables;
        _formBloqueado = true;
      });
    } else {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text("✅ Registro guardado. No hay campañas disponibles para este estudiante."),
            backgroundColor: Colors.green,
          ),
        );
        await Future.delayed(const Duration(seconds: 2));
        if (mounted) {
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
      }
    }
  }

  String _formatearFecha(String fecha) {
    try {
      final parsed = DateFormat('yyyy-MM-dd').parse(fecha);
      return DateFormat('dd/MM/yyyy').format(parsed);
    } catch (_) {
      return fecha;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text("Vacunación"),
        backgroundColor: const Color(0xFF1565C0),
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Card(
          color: Colors.white,
          elevation: 6,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text("Estudiante: ${widget.nombresEstudiante}", style: const TextStyle(fontWeight: FontWeight.bold)),
                  Text("Cédula: ${widget.cedulaEstudiante}"),
                  Text("Sexo: $_sexo"),
                  Text("Edad: $_edadAnios años, $_edadMeses meses, $_edadDias días"),
                  const SizedBox(height: 24),

                  if (vacunasDisponibles.isNotEmpty) ...[
                    DropdownButtonFormField<String>(
                      value: _vacunaSeleccionada,
                      decoration: _inputDecoration("Vacuna"),
                      items: vacunasDisponibles.map((v) => DropdownMenuItem(value: v, child: Text(v))).toList(),
                      onChanged: _formBloqueado ? null : (value) => setState(() => _vacunaSeleccionada = value),
                      validator: (value) => value == null ? 'Seleccione una vacuna' : null,
                    ),
                    const SizedBox(height: 16),
                    DropdownButtonFormField<String>(
                      value: _tipoSeleccionado,
                      decoration: _inputDecoration("Tipo"),
                      items: tipos.map((t) => DropdownMenuItem(value: t, child: Text(t))).toList(),
                      onChanged: _formBloqueado ? null : (value) => setState(() => _tipoSeleccionado = value),
                      validator: (value) => value == null ? 'Seleccione el tipo' : null,
                    ),
                    const SizedBox(height: 16),
                    DropdownButtonFormField<String>(
                      value: _estadoSeleccionado,
                      decoration: _inputDecoration("Estado"),
                      items: estados.map((e) => DropdownMenuItem(value: e, child: Text(e))).toList(),
                      onChanged: _formBloqueado ? null : (value) => setState(() => _estadoSeleccionado = value),
                      validator: (value) => value == null ? 'Seleccione el estado' : null,
                    ),
                    const SizedBox(height: 16),

                    TextFormField(
                      readOnly: true,
                      decoration: _inputDecoration("Fecha de vacunación"),
                      controller: TextEditingController(
                        text: _fechaVacunacion != null
                            ? DateFormat('yyyy-MM-dd').format(_fechaVacunacion!)
                            : '',
                      ),
                      onTap: (_estadoSeleccionado == 'Colocada' && !_formBloqueado)
                          ? () async {
                        final fecha = await showDatePicker(
                          context: context,
                          initialDate: DateTime.now(),
                          firstDate: DateTime(2010),
                          lastDate: DateTime.now(),
                        );
                        if (fecha != null) setState(() => _fechaVacunacion = fecha);
                      }
                          : null,
                    ),
                    const SizedBox(height: 16),

                    if (_estadoSeleccionado == 'No Aplica')
                      TextFormField(
                        controller: _observacionController,
                        decoration: _inputDecoration("Observación (requerida si No Aplica)"),
                        validator: (value) {
                          if (_estadoSeleccionado == 'No Aplica' && (value == null || value.isEmpty)) {
                            return 'Ingrese una observación';
                          }
                          return null;
                        },
                      ),
                    const SizedBox(height: 16),
                  ] else
                    const Text("ℹ️ No hay vacunas asignadas para esta edad."),

                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      icon: _guardando
                          ? const SizedBox(
                        width: 20,
                        height: 20,
                        child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                      )
                          : const Icon(Icons.check_circle_outline),
                      label: _guardando
                          ? const Text("Guardando...")
                          : const Text("Guardar registro"),
                      onPressed: (_guardando || _formBloqueado) ? null : _guardar,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF1565C0),
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        elevation: 4,
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),

                  if (_calificaParaCampania && _campaniasDisponibles.isNotEmpty)
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Divider(color: Colors.grey.shade400, thickness: 1),
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(12),
                          margin: const EdgeInsets.only(bottom: 16),
                          decoration: BoxDecoration(
                            color: Colors.orange.shade100,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: Colors.orange),
                          ),
                          child: Row(
                            children: [
                              Icon(Icons.warning_amber_rounded, color: Colors.orange),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Text(
                                  "IMPORTANTE: Verifique las fechas de vigencia antes de registrar la campaña.",
                                  style: TextStyle(
                                    color: Colors.orange.shade900,
                                    fontWeight: FontWeight.bold,
                                    fontSize: 15,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const Text("Campañas disponibles:", style: TextStyle(fontWeight: FontWeight.bold)),
                        const SizedBox(height: 12),
                        for (var campania in _campaniasDisponibles) ...[
                          Text("🧪 ${campania.nombre}", style: TextStyle(color: Colors.orange.shade800)),
                          Text("💉 Vacuna: ${campania.vacuna}", style: TextStyle(fontSize: 15)),
                          if (campania.fechaInicio != null && campania.fechaFin != null)
                            Padding(
                              padding: const EdgeInsets.only(top: 4.0, bottom: 12.0),
                              child: Text(
                                "📅 Vigencia: ${_formatearFecha(campania.fechaInicio!)} hasta ${_formatearFecha(campania.fechaFin!)}",
                                style: TextStyle(
                                  fontSize: 15,
                                  color: Colors.blue.shade700,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                          SizedBox(
                            width: double.infinity,
                            child: ElevatedButton.icon(
                              icon: const Icon(Icons.local_hospital_outlined),
                              label: Text("Registrar campaña: ${campania.vacuna}"),
                              onPressed: () {
                                Navigator.pushReplacement(
                                  context,
                                  MaterialPageRoute(
                                    builder: (_) => RegistrarCampaniaScreen(
                                      encuestaId: widget.encuestaId,
                                      campaniaId: campania.id,
                                      campaniaNombre: campania.nombre,
                                      vacuna: campania.vacuna,
                                      edadDesdeAnios: campania.edadDesdeAnios,
                                      edadHastaAnios: campania.edadHastaAnios,
                                      fechaInicio: campania.fechaInicio ?? '',
                                      fechaFin: campania.fechaFin ?? '',
                                      sexo: _sexo,
                                      edadAnios: _edadAnios,
                                      cedulaEstudiante: widget.cedulaEstudiante,
                                      nombresEstudiante: widget.nombresEstudiante,
                                    ),
                                  ),
                                );
                              },
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.orange.shade700,
                                foregroundColor: Colors.white,
                                padding: const EdgeInsets.symmetric(vertical: 14),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                elevation: 4,
                              ),
                            ),
                          ),
                          const SizedBox(height: 20),
                        ],
                      ],
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(String label) {
    return InputDecoration(
      labelText: label,
      border: const OutlineInputBorder(),
      filled: true,
      fillColor: Colors.white,
    );
  }
}