class UserModel {
  final String cedula;
  final String nombre;
  final String email;
  final String rol;

  UserModel({
    required this.cedula,
    required this.nombre,
    required this.email,
    required this.rol,
  });

  // Convertir JSON a objeto Dart
  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      cedula: json['cedula'],
      nombre: json['nombre'],
      email: json['email'],
      rol: json['rol'],
    );
  }

  // Convertir objeto Dart a JSON
  Map<String, dynamic> toJson() {
    return {
      'cedula': cedula,
      'nombre': nombre,
      'email': email,
      'rol': rol,
    };
  }
}
