class AlimentacionModel {
  final String id;
  final String encuestaId;
  final double peso;
  final double talla;
  final double imc;
  final String estadoImc;
  final String pesoParaEdad;
  final String tallaParaEdad;

  AlimentacionModel({
    required this.id,
    required this.encuestaId,
    required this.peso,
    required this.talla,
    required this.imc,
    required this.estadoImc,
    required this.pesoParaEdad,
    required this.tallaParaEdad,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'encuesta_id': encuestaId,
      'peso': peso,
      'talla': talla,
      'imc': imc,
      'estado_imc': estadoImc,
      'peso_para_edad': pesoParaEdad,
      'talla_para_edad': tallaParaEdad,
    };
  }

  factory AlimentacionModel.fromMap(Map<String, dynamic> map) {
    return AlimentacionModel(
      id: map['id'],
      encuestaId: map['encuesta_id'],
      peso: map['peso'],
      talla: map['talla'],
      imc: map['imc'],
      estadoImc: map['estado_imc'],
      pesoParaEdad: map['peso_para_edad'],
      tallaParaEdad: map['talla_para_edad'],
    );
  }

  AlimentacionModel copyWith({
    String? id,
    String? encuestaId,
    double? peso,
    double? talla,
    double? imc,
    String? estadoImc,
    String? pesoParaEdad,
    String? tallaParaEdad,
  }) {
    return AlimentacionModel(
      id: id ?? this.id,
      encuestaId: encuestaId ?? this.encuestaId,
      peso: peso ?? this.peso,
      talla: talla ?? this.talla,
      imc: imc ?? this.imc,
      estadoImc: estadoImc ?? this.estadoImc,
      pesoParaEdad: pesoParaEdad ?? this.pesoParaEdad,
      tallaParaEdad: tallaParaEdad ?? this.tallaParaEdad,
    );
  }
}
