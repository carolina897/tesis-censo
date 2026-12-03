import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:censo_salud/database/db_helper.dart';
import 'package:censo_salud/database/unidad_precargada_db.dart';
import 'package:censo_salud/models/unidad_precargada_model.dart';

class RegistrarUnidadScreen extends StatefulWidget {
  const RegistrarUnidadScreen({super.key});

  @override
  State<RegistrarUnidadScreen> createState() => _RegistrarUnidadScreenState();
}

class _RegistrarUnidadScreenState extends State<RegistrarUnidadScreen> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _nombreController = TextEditingController();
  final TextEditingController _direccionController = TextEditingController();
  String _tipoSeleccionado = 'Fiscal';
  bool _cargando = false;

  List<UnidadPrecargadaModel> _unidadesPrecargadas = [];
  UnidadPrecargadaModel? _unidadSeleccionada;

  final List<String> _tipos = ['Fiscal', 'Particular', 'Fisco-Misional'];

  bool _modoManual = false;

  @override
  void initState() {
    super.initState();
    _cargarUnidadesPrecargadas();
  }

  Future<void> _cargarUnidadesPrecargadas() async {
    final unidades = await UnidadPrecargadaDB.obtenerUnidades();
    setState(() {
      _unidadesPrecargadas = unidades;
    });
  }

  Future<void> registrarUnidad() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _cargando = true);

    try {
      String? id = _unidadSeleccionada?.id;

      if (id == null) {
        throw Exception('Debes seleccionar una unidad precargada para registrar.');
      }

      final unidad = {
        'id': id,
        'nombre': _nombreController.text.trim(),
        'direccion': _direccionController.text.trim(),
        'tipo': _tipoSeleccionado,
        'fecha_creacion': DateTime.now().toIso8601String(),
        'sincronizado': 0,
      };

      await DBHelper.insertarUnidad(unidad);

      // ✅ Guardar en SharedPreferences para mostrar en el Dashboard
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('unidad_uuid', id);
      await prefs.setString('unidad_nombre', _nombreController.text.trim());

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('✅ Unidad guardada localmente')),
      );

      Navigator.pop(context, true);
    } catch (e) {
      print("❌ Error al guardar unidad local: $e");
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Error al guardar unidad')),
      );
    } finally {
      setState(() => _cargando = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F6FA),
      appBar: AppBar(
        title: const Text('Registrar unidad educativa'),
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
                children: [
                  const Text(
                    'Seleccione una unidad educativa de la lista',
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF1565C0),
                    ),
                  ),
                  const SizedBox(height: 24),

                  DropdownButtonFormField<UnidadPrecargadaModel>(
                    isExpanded: true,
                    value: _unidadSeleccionada,
                    items: _unidadesPrecargadas.map((unidad) {
                      return DropdownMenuItem(
                        value: unidad,
                        child: Text(unidad.nombre),
                      );
                    }).toList(),
                    onChanged: (unidad) {
                      setState(() {
                        _unidadSeleccionada = unidad;
                        if (unidad != null) {
                          _modoManual = false;
                          _nombreController.text = unidad.nombre;
                          _direccionController.text = unidad.direccion;
                          _tipoSeleccionado = unidad.tipo;
                        }
                      });
                    },
                    decoration: const InputDecoration(
                      labelText: 'Unidad educativa',
                      border: OutlineInputBorder(),
                    ),
                    validator: (value) => value == null ? 'Debes seleccionar una unidad' : null,
                  ),
                  const SizedBox(height: 16),

                  TextFormField(
                    controller: _nombreController,
                    enabled: false,
                    decoration: const InputDecoration(
                      labelText: 'Nombre de la unidad',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 16),

                  TextFormField(
                    controller: _direccionController,
                    enabled: false,
                    decoration: const InputDecoration(
                      labelText: 'Dirección',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 16),

                  DropdownButtonFormField<String>(
                    isExpanded: true,
                    value: _tipoSeleccionado,
                    items: _tipos.map((tipo) {
                      return DropdownMenuItem(value: tipo, child: Text(tipo));
                    }).toList(),
                    onChanged: null,
                    decoration: const InputDecoration(
                      labelText: 'Tipo de unidad',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 30),

                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: _cargando ? null : registrarUnidad,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF1565C0),
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                        elevation: 4,
                      ),
                      child: _cargando
                          ? const CircularProgressIndicator(color: Colors.white)
                          : const Text(
                        'Registrar unidad',
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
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
}
