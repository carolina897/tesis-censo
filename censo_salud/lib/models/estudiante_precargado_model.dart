class EstudiantePrecargadoModel {
  final String cedula;
  final String nombres;
  final String apellidos;
  final String fechaNacimiento;
  final String sexo;
  final bool discapacidad;
  final String? alergias;
  final String? tipoAlergia;
  final String? nombreRepresentante;
  final String? telefonoRepresentante;
  final String? comunidadResidencia;
  final String? parentescoRepresentante;
  final String? poseeSeguro;
  final String? tipoSeguro;
  final String? gradoParalelo;
  final String? profesorNombre;
  final String? profesorCedula;

  EstudiantePrecargadoModel({
    required this.cedula,
    required this.nombres,
    required this.apellidos,
    required this.fechaNacimiento,
    required this.sexo,
    required this.discapacidad,
    this.alergias,
    this.tipoAlergia,
    this.nombreRepresentante,
    this.telefonoRepresentante,
    this.comunidadResidencia,
    this.parentescoRepresentante,
    this.poseeSeguro,
    this.tipoSeguro,
    this.gradoParalelo,
    this.profesorNombre,
    this.profesorCedula,
  });

  factory EstudiantePrecargadoModel.fromJson(Map<String, dynamic> json) {
    return EstudiantePrecargadoModel(
      cedula: json['cedula'],
      nombres: json['nombres'],
      apellidos: json['apellidos'],
      fechaNacimiento: json['fecha_nacimiento'],
      sexo: json['sexo'] ?? '',
      discapacidad: json['discapacidad'] == true || json['discapacidad'] == 'SI',
      alergias: json['alergias'],
      tipoAlergia: json['tipo_alergia'],
      nombreRepresentante: json['nombre_representante'],
      telefonoRepresentante: json['telefono_representante'],
      comunidadResidencia: json['comunidad_residencia'],
      parentescoRepresentante: json['parentesco_representante'],
      poseeSeguro: json['posee_seguro'],
      tipoSeguro: json['tipo_seguro'],
      gradoParalelo: json['grado_paralelo'],
      profesorNombre: json['profesor_nombre'],
      profesorCedula: json['profesor_cedula'],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'cedula': cedula,
      'nombres': nombres,
      'apellidos': apellidos,
      'fecha_nacimiento': fechaNacimiento,
      'sexo': sexo,
      'discapacidad': discapacidad ? 1 : 0,
      'alergias': alergias,
      'tipo_alergia': tipoAlergia,
      'nombre_representante': nombreRepresentante,
      'telefono_representante': telefonoRepresentante,
      'comunidad_residencia': comunidadResidencia,
      'parentesco_representante': parentescoRepresentante,
      'posee_seguro': poseeSeguro,
      'tipo_seguro': tipoSeguro,
      'grado_paralelo': gradoParalelo,
      'profesor_nombre': profesorNombre,
      'profesor_cedula': profesorCedula,
    };
  }
}
