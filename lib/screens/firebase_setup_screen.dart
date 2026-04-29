import 'package:flutter/material.dart';

class FirebaseSetupScreen extends StatelessWidget {
  const FirebaseSetupScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 520),
              child: Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(28),
                  border: Border.all(color: const Color(0xFFE3EAF2)),
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x120D1B2A),
                      blurRadius: 24,
                      offset: Offset(0, 14),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color(0xFFEAF5F9),
                        borderRadius: BorderRadius.circular(18),
                      ),
                      child: const Icon(Icons.cloud_off_outlined, color: Color(0xFF0C5B7D), size: 28),
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'Connect Firebase to launch the app',
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: Color(0xFF0D1B2A)),
                    ),
                    const SizedBox(height: 10),
                    const Text(
                      'The Flutter shell is ready, but Firebase still needs a project configuration before sign-in, Firestore, and Storage can run.',
                      style: TextStyle(color: Color(0xFF52606D), height: 1.5),
                    ),
                    const SizedBox(height: 18),
                    _BulletList(
                      items: const [
                        'Create a Firebase project for San Isidro.',
                        'Enable Email/Password authentication.',
                        'Add Firestore, Storage, Hosting, and Messaging.',
                        'Regenerate Firebase platform config for this app.',
                      ],
                    ),
                    const SizedBox(height: 18),
                    const Text(
                      'Once the project is connected, residents will be routed into sign-in automatically.',
                      style: TextStyle(color: Color(0xFF667085), height: 1.45),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _BulletList extends StatelessWidget {
  const _BulletList({required this.items});

  final List<String> items;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: items
          .map(
            (item) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Padding(
                    padding: EdgeInsets.only(top: 7),
                    child: Icon(Icons.circle, size: 8, color: Color(0xFF16A085)),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      item,
                      style: const TextStyle(color: Color(0xFF334E68), height: 1.45),
                    ),
                  ),
                ],
              ),
            ),
          )
          .toList(),
    );
  }
}
