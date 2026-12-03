class RegistroCampaniaModel {
  final String id;
  final String encuestaId;
  final String campaniaId;
  final String fechaVacunacion;
  final String createdAt;

  RegistroCampaniaModel({
    required this.id,
    required this.encuestaId,
    required this.campaniaId,
    required this.fechaVacunacion,
    required this.createdAt,
  });

  factory RegistroCampaniaModel.fromMap(Map<String, dynamic> map) {
    return RegistroCampaniaModel(
      id: map['id'],
      encuestaId: map['encuesta_id'],
      campaniaId: map['campania_id'],
      fechaVacunacion: map['fecha_vacunacion'],
      createdAt: map['created_at'],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'encuesta_id': encuestaId,
      'campania_id': campaniaId,
      'fecha_vacunacion': fechaVacunacion,
      'created_at': createdAt,
    };
  }
}
