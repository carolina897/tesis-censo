class EncuestaModel {
  final String id;
  final String usuarioId;
  final String cedulaEstudiante;
  final String fecha;
  final String tipoEncuesta;

  EncuestaModel({
    required this.id,
    required this.usuarioId,
    required this.cedulaEstudiante,
    required this.fecha,
    required this.tipoEncuesta,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'usuario_id': usuarioId,
      'cedula_estudiante': cedulaEstudiante,
      'fecha': fecha,
      'tipo_encuesta': tipoEncuesta, // ← actualizado
    };
  }

  factory EncuestaModel.fromMap(Map<String, dynamic> map) {
    return EncuestaModel(
      id: map['id'],
      usuarioId: map['usuario_id'] ?? '',
      cedulaEstudiante: map['cedula_estudiante'] ?? '',
      fecha: map['fecha'] ?? '',
      tipoEncuesta: map['tipo_encuesta'] ?? '', // ← actualizado
    );
  }
}
