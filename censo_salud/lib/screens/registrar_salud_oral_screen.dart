import 'package:flutter/material.dart';
import 'package:uuid/uuid.dart';
import 'package:intl/intl.dart';
import 'package:censo_salud/models/salud_oral_model.dart';
import 'package:censo_salud/database/salud_oral_db.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'modulo_salud_screen.dart';

class RegistrarSaludOralScreen extends StatefulWidget {
  final String encuestaId;
  final String cedulaEstudiante;
  final String nombresEstudiante;

  const RegistrarSaludOralScreen({
    super.key,
    required this.encuestaId,
    required this.cedulaEstudiante,
    required this.nombresEstudiante,
  });

  @override
  State<RegistrarSaludOralScreen> createState() => _RegistrarSaludOralScreenState();
}

class _RegistrarSaludOralScreenState extends State<RegistrarSaludOralScreen> {
  String _sexo = '';
  int _edadAnios = 0;
  int _edadMeses = 0;

  final Map<String, String> estadoPiezas = {};
  final List<String> piezasParaExtraccion = [];

  int sanoSuperior = 0;
  int sanoInferior = 0;
  int cariadoSuperior = 0;
  int cariadoInferior = 0;
  int obturadoSuperior = 0;
  int obturadoInferior = 0;
  int perdidoSuperior = 0;
  int perdidoInferior = 0;

  bool placaBacteriana = false;
  bool aplicacionFluor = false;
  bool aplicacionSellantes = false;

  DateTime? fechaPlaca;
  DateTime? fechaFluor;
  DateTime? fechaSellantes;

  TextEditingController observacionesController = TextEditingController();

  List<String> piezasSuperior = [];
  List<String> piezasInferior = [];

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
      final est = result.first;
      final sexo = est['sexo']?.toString() ?? '';
      final fechaNacimientoStr = est['fecha_nacimiento']?.toString() ?? '';

      try {
        final fechaNacimiento = DateFormat('yyyy-MM-dd').parse(fechaNacimientoStr);
        final ahora = DateTime.now();
        _edadAnios = ahora.year - fechaNacimiento.year;
        if (ahora.month < fechaNacimiento.month || (ahora.month == fechaNacimiento.month && ahora.day < fechaNacimiento.day)) {
          _edadAnios--;
        }
        _edadMeses = ahora.month - fechaNacimiento.month;
        if (_edadMeses < 0) _edadMeses += 12;

        setState(() {
          _sexo = sexo;
          _definirPiezasPorEdad();
        });
      } catch (_) {}
    }
  }

  void _definirPiezasPorEdad() {
    estadoPiezas.clear();
    piezasSuperior.clear();
    piezasInferior.clear();
    piezasParaExtraccion.clear();

    if (_edadAnios <= 5) {
      piezasSuperior.addAll(['55','54','53','52','51','61','62','63','64','65']);
      piezasInferior.addAll(['85','84','83','82','81','71','72','73','74','75']);
    } else {
      piezasSuperior.addAll(['18','17','16','15','14','13','12','11','21','22','23','24','25','26','27','28']);
      piezasInferior.addAll(['48','47','46','45','44','43','42','41','31','32','33','34','35','36','37','38']);
    }

    for (var p in [...piezasSuperior, ...piezasInferior]) {
      estadoPiezas[p] = 'SANO';
    }

    _actualizarConteo();
  }

  void _actualizarConteo() {
    sanoSuperior = piezasSuperior.where((p) => estadoPiezas[p] == 'SANO').length;
    sanoInferior = piezasInferior.where((p) => estadoPiezas[p] == 'SANO').length;
    cariadoSuperior = piezasSuperior.where((p) => estadoPiezas[p] == 'CARIADO').length;
    cariadoInferior = piezasInferior.where((p) => estadoPiezas[p] == 'CARIADO').length;
    obturadoSuperior = piezasSuperior.where((p) => estadoPiezas[p] == 'OBTURADO').length;
    obturadoInferior = piezasInferior.where((p) => estadoPiezas[p] == 'OBTURADO').length;
    perdidoSuperior = piezasSuperior.where((p) => estadoPiezas[p] == 'PERDIDO').length;
    perdidoInferior = piezasInferior.where((p) => estadoPiezas[p] == 'PERDIDO').length;
    setState(() {});
  }

  int _calcularTotalEvaluadas() {
    return estadoPiezas.values.where((e) => e != 'NO APLICA').length;
  }

  Color _colorPorEstado(String estado) {
    switch (estado) {
      case 'SANO': return Colors.green.shade400;
      case 'CARIADO': return Colors.red.shade400;
      case 'OBTURADO': return Colors.orange.shade400;
      case 'PERDIDO': return Colors.grey.shade700;
      case 'EXTRACCIÓN INDICADA': return Colors.purple.shade600;
      case 'NO APLICA': return Colors.white;
      default: return Colors.grey.shade300;
    }
  }

  void _mostrarMenuEstado(String pieza) async {
    final opciones = ['SANO', 'CARIADO', 'OBTURADO', 'PERDIDO', 'EXTRACCIÓN INDICADA', 'NO APLICA'];
    final seleccion = await showMenu<String>(
      context: context,
      position: const RelativeRect.fromLTRB(100, 100, 100, 100),
      items: opciones.map((op) => PopupMenuItem(value: op, child: Text(op))).toList(),
    );
    if (seleccion != null) {
      setState(() {
        estadoPiezas[pieza] = seleccion;
        if (seleccion == 'EXTRACCIÓN INDICADA') {
          if (!piezasParaExtraccion.contains(pieza)) piezasParaExtraccion.add(pieza);
        } else {
          piezasParaExtraccion.remove(pieza);
        }
        _actualizarConteo();
      });
    }
  }

  Widget _buildFilaPiezas(List<String> piezas) {
    return Wrap(
      alignment: WrapAlignment.center,
      spacing: 6,
      runSpacing: 6,
      children: piezas.map((pieza) {
        final estado = estadoPiezas[pieza]!;
        return GestureDetector(
          onTap: () => _mostrarMenuEstado(pieza),
          child: Container(
            width: 70,
            padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
            decoration: BoxDecoration(
              color: _colorPorEstado(estado),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: Colors.black12),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text("P $pieza", style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                Text(
                  estado == 'EXTRACCIÓN INDICADA' ? '👉🦷' : estado,
                  style: const TextStyle(color: Colors.white, fontSize: 10),
                ),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }


  Future<void> _guardar() async {
    final model = SaludOralModel(
      id: const Uuid().v4(),
      encuestaId: widget.encuestaId,
      piezasSanasSuperior: sanoSuperior,
      piezasSanasInferior: sanoInferior,
      piezasCariadasSuperior: cariadoSuperior,
      piezasCariadasInferior: cariadoInferior,
      piezasObturadasSuperior: obturadoSuperior,
      piezasObturadasInferior: obturadoInferior,
      piezasPerdidasSuperior: perdidoSuperior,
      piezasPerdidasInferior: perdidoInferior,
      extraccionIndicadaSuperior: piezasParaExtraccion.where((p) => piezasSuperior.contains(p)).join(', '),
      extraccionIndicadaInferior: piezasParaExtraccion.where((p) => piezasInferior.contains(p)).join(', '),
      placaBacteriana: placaBacteriana,
      aplicacionFluor: aplicacionFluor,
      aplicacionSellantes: aplicacionSellantes,
      fechaPlacaBacteriana: fechaPlaca != null ? DateFormat('yyyy-MM-dd').format(fechaPlaca!) : null,
      fechaAplicacionFluor: fechaFluor != null ? DateFormat('yyyy-MM-dd').format(fechaFluor!) : null,
      fechaAplicacionSellantes: fechaSellantes != null ? DateFormat('yyyy-MM-dd').format(fechaSellantes!) : null,
      observaciones: observacionesController.text.trim().isNotEmpty ? observacionesController.text.trim() : null,
      totalPiezas: estadoPiezas.length - estadoPiezas.values.where((e) => e == 'NO APLICA').length,
      piezasNoAplica: estadoPiezas.values.where((e) => e == 'NO APLICA').length,
    );

    await SaludOralDB.insertar(model);

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text("✅ Registro guardado localmente"), backgroundColor: Colors.green),
    );

    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => ModuloSaludScreen(
          cedulaEstudiante: widget.cedulaEstudiante,
          nombresEstudiante: widget.nombresEstudiante,
          encuestaId: widget.encuestaId,
          tipoEncuesta: 'salud_oral',
        ),
      ),
    );
  }

  Widget _buildCheckboxConFecha({
    required String label,
    required bool value,
    required ValueChanged<bool?> onChanged,
    required DateTime? fecha,
    required ValueChanged<DateTime> onFechaSeleccionada,
  }) {
    return Row(
      children: [
        Checkbox(value: value, onChanged: onChanged),
        Expanded(child: Text(label)),
        if (value)
          TextButton(
            onPressed: () async {
              DateTime? picked = await showDatePicker(
                context: context,
                initialDate: DateTime.now(),
                firstDate: DateTime(2020),
                lastDate: DateTime(2100),
              );
              if (picked != null) onFechaSeleccionada(picked);
            },
            child: Text(
              fecha != null ? DateFormat('dd/MM/yyyy').format(fecha) : 'Programar fecha de intervención',
              style: const TextStyle(color: Colors.blue),
            ),
          )
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text("Salud oral"),
        backgroundColor: const Color(0xFF1565C0),
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text("Estudiante: ${widget.nombresEstudiante}", style: const TextStyle(fontWeight: FontWeight.bold)),
            Text("Cédula: ${widget.cedulaEstudiante}"),
            Text("Sexo: $_sexo"),
            Text("Edad: $_edadAnios años y $_edadMeses meses"),
            const SizedBox(height: 20),
            const Text("🦷 Maxilar Superior", style: TextStyle(fontWeight: FontWeight.bold)),
            _buildFilaPiezas(piezasSuperior),
            const SizedBox(height: 16),
            const Text("🦷 Maxilar Inferior", style: TextStyle(fontWeight: FontWeight.bold)),
            _buildFilaPiezas(piezasInferior),
            const SizedBox(height: 20),
            Text("✅ Sanas: Superior $sanoSuperior | Inferior $sanoInferior"),
            Text("🦷 Cariadas: Superior $cariadoSuperior | Inferior $cariadoInferior"),
            Text("🧱 Obturadas: Superior $obturadoSuperior | Inferior $obturadoInferior"),
            Text("❌ Perdidas: Superior $perdidoSuperior | Inferior $perdidoInferior"),
            Text("👉🦷Extracción indicada: ${piezasParaExtraccion.join(', ')}"),
            Text("🧮 Total de piezas evaluadas: ${_calcularTotalEvaluadas()}"),
            const SizedBox(height: 20),
            _buildCheckboxConFecha(
              label: "Presencia de placa bacteriana / Profilaxis",
              value: placaBacteriana,
              onChanged: (val) => setState(() => placaBacteriana = val!),
              fecha: fechaPlaca,
              onFechaSeleccionada: (f) => setState(() => fechaPlaca = f),
            ),
            const SizedBox(height: 12),
            _buildCheckboxConFecha(
              label: "Necesita aplicación de flúor",
              value: aplicacionFluor,
              onChanged: (val) => setState(() => aplicacionFluor = val!),
              fecha: fechaFluor,
              onFechaSeleccionada: (f) => setState(() => fechaFluor = f),
            ),
            const SizedBox(height: 12),
            _buildCheckboxConFecha(
              label: "Necesita aplicación de sellantes",
              value: aplicacionSellantes,
              onChanged: (val) => setState(() => aplicacionSellantes = val!),
              fecha: fechaSellantes,
              onFechaSeleccionada: (f) => setState(() => fechaSellantes = f),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: observacionesController,
              maxLines: 3,
              decoration: const InputDecoration(
                labelText: 'Observaciones (opcional)',
                border: OutlineInputBorder(),
                filled: true,
                fillColor: Colors.white,
              ),
            ),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                icon: const Icon(Icons.save),
                label: const Text("Guardar registro"),
                onPressed: _guardar,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF1565C0),
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
