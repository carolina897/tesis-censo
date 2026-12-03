import 'package:flutter/material.dart';
import 'package:censo_salud/services/session_manager.dart';
import 'dashboard_page.dart';
import 'login_page.dart';
import 'dart:async';

class HomePage extends StatefulWidget {
  @override
  _HomePageState createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  @override
  void initState() {
    super.initState();
    // Redirige después de 5 segundos
    Timer(const Duration(seconds: 5), _checkSessionAndRedirect);
  }

  void _checkSessionAndRedirect() async {
    final isLoggedIn = await SessionManager.isLoggedIn();

    if (isLoggedIn) {
      final session = await SessionManager.getSessionData();
      final rol = session['role'];

      if (rol == 'admin' || rol == 'encuestador' || rol == 'odontologo') {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => const DashboardPage()),
        );
      } else {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => LoginPage()),
        );
      }
    } else {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => LoginPage()),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Censo de salud")),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: const [
            Icon(Icons.health_and_safety, size: 100, color: Colors.blue),
            SizedBox(height: 20),
            Text(
              "Bienvenido al censo de salud",
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
          ],
        ),
      ),
    );
  }
}
