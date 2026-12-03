import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:censo_salud/main.dart';

void main() {
  testWidgets('La pantalla de inicio muestra campos de correo y contraseña', (WidgetTester tester) async {
    // Cargar la app
    await tester.pumpWidget(MyApp());

    // Verificar que los campos de texto estén presentes
    expect(find.byType(TextField), findsNWidgets(2));
    expect(find.text('Correo Electrónico'), findsOneWidget);
    expect(find.text('Contraseña'), findsOneWidget);

    // Verificar que el botón esté presente
    expect(find.text('Iniciar Sesión'), findsOneWidget);
  });
}
