import 'package:flutter/material.dart';

import 'screens/auth_gate_screen.dart';

class SanIsidroApp extends StatelessWidget {
  const SanIsidroApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'San Isidro App',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF0C5B7D),
          brightness: Brightness.light,
        ),
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFF4F7FB),
      ),
      home: const AuthGateScreen(),
    );
  }
}
