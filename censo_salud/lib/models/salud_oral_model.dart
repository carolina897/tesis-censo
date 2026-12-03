class SaludOralModel {
  final String id;
  final String encuestaId;

  final int piezasSanasSuperior;
  final int piezasSanasInferior;
  final int piezasCariadasSuperior;
  final int piezasCariadasInferior;
  final int piezasObturadasSuperior;
  final int piezasObturadasInferior;
  final int piezasPerdidasSuperior;
  final int piezasPerdidasInferior;

  final String? extraccionIndicadaSuperior;
  final String? extraccionIndicadaInferior;

  final bool placaBacteriana;
  final bool aplicacionFluor;
  final bool aplicacionSellantes;

  final String? fechaPlacaBacteriana;
  final String? fechaAplicacionFluor;
  final String? fechaAplicacionSellantes;
  final String? observaciones;

  final int totalPiezas;       // ✅ nuevo
  final int piezasNoAplica;    // ✅ nuevo

  SaludOralModel({
    required this.id,
    required this.encuestaId,
    required this.piezasSanasSuperior,
    required this.piezasSanasInferior,
    required this.piezasCariadasSuperior,
    required this.piezasCariadasInferior,
    required this.piezasObturadasSuperior,
    required this.piezasObturadasInferior,
    required this.piezasPerdidasSuperior,
    required this.piezasPerdidasInferior,
    this.extraccionIndicadaSuperior,
    this.extraccionIndicadaInferior,
    required this.placaBacteriana,
    required this.aplicacionFluor,
    required this.aplicacionSellantes,
    this.fechaPlacaBacteriana,
    this.fechaAplicacionFluor,
    this.fechaAplicacionSellantes,
    this.observaciones,
    required this.totalPiezas,
    required this.piezasNoAplica,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'encuesta_id': encuestaId,
      'piezas_sanas_superior': piezasSanasSuperior,
      'piezas_sanas_inferior': piezasSanasInferior,
      'piezas_cariadas_superior': piezasCariadasSuperior,
      'piezas_cariadas_inferior': piezasCariadasInferior,
      'piezas_obturadas_superior': piezasObturadasSuperior,
      'piezas_obturadas_inferior': piezasObturadasInferior,
      'piezas_perdidas_superior': piezasPerdidasSuperior,
      'piezas_perdidas_inferior': piezasPerdidasInferior,
      'extraccion_indicada_superior': extraccionIndicadaSuperior,
      'extraccion_indicada_inferior': extraccionIndicadaInferior,
      'placa_bacteriana': placaBacteriana ? 1 : 0,
      'aplicacion_fluor': aplicacionFluor ? 1 : 0,
      'aplicacion_sellantes': aplicacionSellantes ? 1 : 0,
      'fecha_placa_bacteriana': fechaPlacaBacteriana,
      'fecha_aplicacion_fluor': fechaAplicacionFluor,
      'fecha_aplicacion_sellantes': fechaAplicacionSellantes,
      'observaciones': observaciones,
      'total_piezas': totalPiezas,               // ✅ nuevo
      'piezas_no_aplica': piezasNoAplica,        // ✅ nuevo
    };
  }

  factory SaludOralModel.fromMap(Map<String, dynamic> map) {
    return SaludOralModel(
      id: map['id'],
      encuestaId: map['encuesta_id'],
      piezasSanasSuperior: map['piezas_sanas_superior'],
      piezasSanasInferior: map['piezas_sanas_inferior'],
      piezasCariadasSuperior: map['piezas_cariadas_superior'],
      piezasCariadasInferior: map['piezas_cariadas_inferior'],
      piezasObturadasSuperior: map['piezas_obturadas_superior'],
      piezasObturadasInferior: map['piezas_obturadas_inferior'],
      piezasPerdidasSuperior: map['piezas_perdidas_superior'],
      piezasPerdidasInferior: map['piezas_perdidas_inferior'],
      extraccionIndicadaSuperior: map['extraccion_indicada_superior'],
      extraccionIndicadaInferior: map['extraccion_indicada_inferior'],
      placaBacteriana: map['placa_bacteriana'] == 1,
      aplicacionFluor: map['aplicacion_fluor'] == 1,
      aplicacionSellantes: map['aplicacion_sellantes'] == 1,
      fechaPlacaBacteriana: map['fecha_placa_bacteriana'],
      fechaAplicacionFluor: map['fecha_aplicacion_fluor'],
      fechaAplicacionSellantes: map['fecha_aplicacion_sellantes'],
      observaciones: map['observaciones'],
      totalPiezas: map['total_piezas'] ?? 0,             // ✅
      piezasNoAplica: map['piezas_no_aplica'] ?? 0,      // ✅
    );
  }
}
