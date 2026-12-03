class HigieneModel {
  final String id;
  final String encuestaId;

  final bool participaRiesgosVectores;
  final int? numeroVectores;

  final bool participaEspaciosSaludables;
  final int? numeroEspaciosSaludables;

  final bool participaLavadoManos;
  final int? numeroLavadoManos;

  final bool participaAguaSegura;
  final int? numeroAguaSegura;

  HigieneModel({
    required this.id,
    required this.encuestaId,
    required this.participaRiesgosVectores,
    this.numeroVectores,
    required this.participaEspaciosSaludables,
    this.numeroEspaciosSaludables,
    required this.participaLavadoManos,
    this.numeroLavadoManos,
    required this.participaAguaSegura,
    this.numeroAguaSegura,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'encuesta_id': encuestaId,
      'participa_riesgos_vectores': participaRiesgosVectores ? 1 : 0,
      'numero_vectores': numeroVectores,
      'participa_espacios_saludables': participaEspaciosSaludables ? 1 : 0,
      'numero_espacios_saludables': numeroEspaciosSaludables,
      'participa_lavado_manos': participaLavadoManos ? 1 : 0,
      'numero_lavado_manos': numeroLavadoManos,
      'participa_agua_segura': participaAguaSegura ? 1 : 0,
      'numero_agua_segura': numeroAguaSegura,
    };
  }

  factory HigieneModel.fromMap(Map<String, dynamic> map) {
    return HigieneModel(
      id: map['id'],
      encuestaId: map['encuesta_id'],
      participaRiesgosVectores: map['participa_riesgos_vectores'] == 1,
      numeroVectores: map['numero_vectores'],
      participaEspaciosSaludables: map['participa_espacios_saludables'] == 1,
      numeroEspaciosSaludables: map['numero_espacios_saludables'],
      participaLavadoManos: map['participa_lavado_manos'] == 1,
      numeroLavadoManos: map['numero_lavado_manos'],
      participaAguaSegura: map['participa_agua_segura'] == 1,
      numeroAguaSegura: map['numero_agua_segura'],
    );
  }
}
