class SaludMentalModel {
  final String id;
  final String encuestaId;

  // Antecedentes de violencia
  final bool violenciaFisicaFamiliar;
  final bool violenciaFisicaEscolar;
  final bool violenciaFisicaOtro;
  final bool violenciaPsicologicaFamiliar;
  final bool violenciaPsicologicaEscolar;
  final bool violenciaPsicologicaOtro;
  final bool violenciaSexualFamiliar;
  final bool violenciaSexualEscolar;
  final bool violenciaSexualOtro;

  // Consumo de sustancias
  final bool alcoholPasado;
  final bool alcoholActual;
  final bool tabacoPasado;
  final bool tabacoActual;
  final bool drogasPasado;
  final bool drogasActual;

  // Ansiedad, depresión, suicidio
  final bool ansiedadPasada;
  final bool ansiedadActual;
  final bool depresionPasada;
  final bool depresionActual;
  final bool intentoSuicidioPasado;
  final bool intentoSuicidioActual;

  SaludMentalModel({
    required this.id,
    required this.encuestaId,
    required this.violenciaFisicaFamiliar,
    required this.violenciaFisicaEscolar,
    required this.violenciaFisicaOtro,
    required this.violenciaPsicologicaFamiliar,
    required this.violenciaPsicologicaEscolar,
    required this.violenciaPsicologicaOtro,
    required this.violenciaSexualFamiliar,
    required this.violenciaSexualEscolar,
    required this.violenciaSexualOtro,
    required this.alcoholPasado,
    required this.alcoholActual,
    required this.tabacoPasado,
    required this.tabacoActual,
    required this.drogasPasado,
    required this.drogasActual,
    required this.ansiedadPasada,
    required this.ansiedadActual,
    required this.depresionPasada,
    required this.depresionActual,
    required this.intentoSuicidioPasado,
    required this.intentoSuicidioActual,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'encuesta_id': encuestaId,
      'violencia_fisica_familiar': violenciaFisicaFamiliar ? 1 : 0,
      'violencia_fisica_escolar': violenciaFisicaEscolar ? 1 : 0,
      'violencia_fisica_otro': violenciaFisicaOtro ? 1 : 0,
      'violencia_psicologica_familiar': violenciaPsicologicaFamiliar ? 1 : 0,
      'violencia_psicologica_escolar': violenciaPsicologicaEscolar ? 1 : 0,
      'violencia_psicologica_otro': violenciaPsicologicaOtro ? 1 : 0,
      'violencia_sexual_familiar': violenciaSexualFamiliar ? 1 : 0,
      'violencia_sexual_escolar': violenciaSexualEscolar ? 1 : 0,
      'violencia_sexual_otro': violenciaSexualOtro ? 1 : 0,
      'alcohol_pasado': alcoholPasado ? 1 : 0,
      'alcohol_actual': alcoholActual ? 1 : 0,
      'tabaco_pasado': tabacoPasado ? 1 : 0,
      'tabaco_actual': tabacoActual ? 1 : 0,
      'drogas_pasado': drogasPasado ? 1 : 0,
      'drogas_actual': drogasActual ? 1 : 0,
      'ansiedad_pasada': ansiedadPasada ? 1 : 0,
      'ansiedad_actual': ansiedadActual ? 1 : 0,
      'depresion_pasada': depresionPasada ? 1 : 0,
      'depresion_actual': depresionActual ? 1 : 0,
      'intento_suicidio_pasado': intentoSuicidioPasado ? 1 : 0,
      'intento_suicidio_actual': intentoSuicidioActual ? 1 : 0,
    };
  }

  factory SaludMentalModel.fromMap(Map<String, dynamic> map) {
    return SaludMentalModel(
      id: map['id'],
      encuestaId: map['encuesta_id'],
      violenciaFisicaFamiliar: map['violencia_fisica_familiar'] == 1,
      violenciaFisicaEscolar: map['violencia_fisica_escolar'] == 1,
      violenciaFisicaOtro: map['violencia_fisica_otro'] == 1,
      violenciaPsicologicaFamiliar: map['violencia_psicologica_familiar'] == 1,
      violenciaPsicologicaEscolar: map['violencia_psicologica_escolar'] == 1,
      violenciaPsicologicaOtro: map['violencia_psicologica_otro'] == 1,
      violenciaSexualFamiliar: map['violencia_sexual_familiar'] == 1,
      violenciaSexualEscolar: map['violencia_sexual_escolar'] == 1,
      violenciaSexualOtro: map['violencia_sexual_otro'] == 1,
      alcoholPasado: map['alcohol_pasado'] == 1,
      alcoholActual: map['alcohol_actual'] == 1,
      tabacoPasado: map['tabaco_pasado'] == 1,
      tabacoActual: map['tabaco_actual'] == 1,
      drogasPasado: map['drogas_pasado'] == 1,
      drogasActual: map['drogas_actual'] == 1,
      ansiedadPasada: map['ansiedad_pasada'] == 1,
      ansiedadActual: map['ansiedad_actual'] == 1,
      depresionPasada: map['depresion_pasada'] == 1,
      depresionActual: map['depresion_actual'] == 1,
      intentoSuicidioPasado: map['intento_suicidio_pasado'] == 1,
      intentoSuicidioActual: map['intento_suicidio_actual'] == 1,
    );
  }
}
