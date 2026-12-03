class EstudianteModel {
  final String cedula;
  final String unidadId;
  final String unidadNombre;
  final String nombres;
  final String apellidos;
  final String fechaNacimiento;
  final String sexo;
  final String discapacidad;
  final String alergias;
  final String tipoAlergia;
  final String representanteNombre;
  final String representanteTelefono;
  final String parentescoRepresentante;
  final String comunidadResidencia;
  final String poseeSeguro;
  final String tipoSeguro;
  final String gradoParalelo;
  final String fechaRegistro;
  final int sincronizado;
  final String profesorNombre;
  final String profesorCedula;

  EstudianteModel({
    required this.cedula,
    required this.unidadId,
    required this.unidadNombre,
    required this.nombres,
    required this.apellidos,
    required this.fechaNacimiento,
    required this.sexo,
    required this.discapacidad,
    required this.alergias,
    required this.tipoAlergia,
    required this.representanteNombre,
    required this.representanteTelefono,
    required this.parentescoRepresentante,
    required this.comunidadResidencia,
    required this.poseeSeguro,
    required this.tipoSeguro,
    required this.gradoParalelo,
    required this.fechaRegistro,
    this.sincronizado = 0,
    required this.profesorNombre,
    required this.profesorCedula,
  });

  Map<String, dynamic> toMap() {
    return {
      'cedula': cedula,
      'unidad_id': unidadId,
      'unidad_nombre': unidadNombre,
      'nombres': nombres,
      'apellidos': apellidos,
      'fecha_nacimiento': fechaNacimiento,
      'sexo': sexo,
      'discapacidad': discapacidad,
      'alergias': alergias,
      'tipo_alergia': tipoAlergia,
      'representante_nombre': representanteNombre,
      'representante_telefono': representanteTelefono,
      'parentesco_representante': parentescoRepresentante,
      'comunidad_residencia': comunidadResidencia,
      'posee_seguro': poseeSeguro,
      'tipo_seguro': tipoSeguro,
      'grado_paralelo': gradoParalelo,
      'fecha_registro': fechaRegistro,
      'sincronizado': sincronizado,
      'profesor_nombre': profesorNombre,
      'profesor_cedula': profesorCedula,
    };
  }

  factory EstudianteModel.fromMap(Map<String, dynamic> map) {
    return EstudianteModel(
      cedula: map['cedula'],
      unidadId: map['unidad_id'],
      unidadNombre: map['unidad_nombre'] ?? '',
      nombres: map['nombres'],
      apellidos: map['apellidos'],
      fechaNacimiento: map['fecha_nacimiento'],
      sexo: map['sexo'],
      discapacidad: map['discapacidad'],
      alergias: map['alergias'],
      tipoAlergia: map['tipo_alergia'] ?? '',
      representanteNombre: map['representante_nombre'],
      representanteTelefono: map['representante_telefono'],
      parentescoRepresentante: map['parentesco_representante'] ?? '',
      comunidadResidencia: map['comunidad_residencia'],
      poseeSeguro: map['posee_seguro'] ?? '',
      tipoSeguro: map['tipo_seguro'] ?? '',
      gradoParalelo: map['grado_paralelo'] ?? '',
      fechaRegistro: map['fecha_registro'],
      sincronizado: map['sincronizado'] ?? 0,
      profesorNombre: map['profesor_nombre'] ?? '',
      profesorCedula: map['profesor_cedula'] ?? '',
    );
  }
}
