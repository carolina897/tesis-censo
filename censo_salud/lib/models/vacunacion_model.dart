class VacunacionModel {
  final String id;
  final String encuestaId;
  final String vacuna;
  final String fechaVacunacion;
  final String tipo;
  final String estado;
  final String? observacion; // ✅ Nuevo campo, opcional

  VacunacionModel({
    required this.id,
    required this.encuestaId,
    required this.vacuna,
    required this.fechaVacunacion,
    required this.tipo,
    required this.estado,
    this.observacion,
  });

  // Convertir a mapa para guardar en SQLite
  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'encuesta_id': encuestaId,
      'vacuna': vacuna,
      'fecha_vacunacion': fechaVacunacion,
      'tipo': tipo,
      'estado': estado,
      'observacion': observacion, // ✅ Incluido
    };
  }

  // Construir desde mapa al leer de SQLite
  factory VacunacionModel.fromMap(Map<String, dynamic> map) {
    return VacunacionModel(
      id: map['id'],
      encuestaId: map['encuesta_id'],
      vacuna: map['vacuna'],
      fechaVacunacion: map['fecha_vacunacion'],
      tipo: map['tipo'],
      estado: map['estado'],
      observacion: map['observacion'], // ✅ Incluido
    );
  }
}
