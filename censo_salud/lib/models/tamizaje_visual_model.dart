class TamizajeVisualModel {
  final String id;
  final String encuestaId;
  final String ojoIzquierdoSinLentes;
  final String ojoDerechoSinLentes;
  final String? ojoIzquierdoConLentes;
  final String? ojoDerechoConLentes;
  final String resultadoSinLentes;
  final String? resultadoConLentes;

  TamizajeVisualModel({
    required this.id,
    required this.encuestaId,
    required this.ojoIzquierdoSinLentes,
    required this.ojoDerechoSinLentes,
    this.ojoIzquierdoConLentes,
    this.ojoDerechoConLentes,
    required this.resultadoSinLentes,
    this.resultadoConLentes,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'encuesta_id': encuestaId,
      'ojo_izquierdo_sin_lentes': ojoIzquierdoSinLentes,
      'ojo_derecho_sin_lentes': ojoDerechoSinLentes,
      'ojo_izquierdo_con_lentes': ojoIzquierdoConLentes,
      'ojo_derecho_con_lentes': ojoDerechoConLentes,
      'resultado_sin_lentes': resultadoSinLentes,
      'resultado_con_lentes': resultadoConLentes,
    };
  }

  factory TamizajeVisualModel.fromMap(Map<String, dynamic> map) {
    return TamizajeVisualModel(
      id: map['id'],
      encuestaId: map['encuesta_id'],
      ojoIzquierdoSinLentes: map['ojo_izquierdo_sin_lentes'],
      ojoDerechoSinLentes: map['ojo_derecho_sin_lentes'],
      ojoIzquierdoConLentes: map['ojo_izquierdo_con_lentes'],
      ojoDerechoConLentes: map['ojo_derecho_con_lentes'],
      resultadoSinLentes: map['resultado_sin_lentes'],
      resultadoConLentes: map['resultado_con_lentes'],
    );
  }
}
