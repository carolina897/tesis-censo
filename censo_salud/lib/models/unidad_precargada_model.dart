class UnidadPrecargadaModel {
  final String id;
  final String nombre;
  final String direccion;
  final String tipo;

  UnidadPrecargadaModel({
    required this.id,
    required this.nombre,
    required this.direccion,
    required this.tipo,
  });

  // Para crear un modelo desde el JSON recibido del backend
  factory UnidadPrecargadaModel.fromJson(Map<String, dynamic> json) {
    return UnidadPrecargadaModel(
      id: json['id'],
      nombre: json['nombre'],
      direccion: json['direccion'],
      tipo: json['tipo'],
    );
  }

  // Para guardar el modelo en SQLite
  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'nombre': nombre,
      'direccion': direccion,
      'tipo': tipo,
    };
  }

  // Para reconstruir desde SQLite
  factory UnidadPrecargadaModel.fromMap(Map<String, dynamic> map) {
    return UnidadPrecargadaModel(
      id: map['id'],
      nombre: map['nombre'],
      direccion: map['direccion'],
      tipo: map['tipo'],
    );
  }
}
