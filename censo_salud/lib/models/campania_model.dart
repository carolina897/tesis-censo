class CampaniaModel {
  final String id;
  final String nombre;
  final String vacuna;
  final int edadDesdeAnios;
  final int edadHastaAnios;
  final String? fechaInicio; // ✅ nuevo campo
  final String? fechaFin;    // ✅ nuevo campo
  final String createdAt;

  CampaniaModel({
    required this.id,
    required this.nombre,
    required this.vacuna,
    required this.edadDesdeAnios,
    required this.edadHastaAnios,
    required this.createdAt,
    this.fechaInicio,
    this.fechaFin,
  });

  factory CampaniaModel.fromMap(Map<String, dynamic> map) {
    return CampaniaModel(
      id: map['id'] ?? '',
      nombre: map['nombre'] ?? '',
      vacuna: map['vacuna'] ?? '',
      edadDesdeAnios: map['edad_desde_anios'] ?? 0,
      edadHastaAnios: map['edad_hasta_anios'] ?? 0,
      fechaInicio: map['fecha_inicio'],
      fechaFin: map['fecha_fin'],
      createdAt: map['created_at'] ?? '',
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'nombre': nombre,
      'vacuna': vacuna,
      'edad_desde_anios': edadDesdeAnios,
      'edad_hasta_anios': edadHastaAnios,
      'fecha_inicio': fechaInicio,
      'fecha_fin': fechaFin,
      'created_at': createdAt,
    };
  }
}
