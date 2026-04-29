import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

class AlertsScreen extends StatelessWidget {
  const AlertsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Emergency Alerts')),
      body: Firebase.apps.isEmpty
          ? const _EmptyState(
              title: 'Connect Firebase to show live alerts',
              subtitle: 'Announcements marked as alert will appear here in real time.',
            )
          : StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
              stream: FirebaseFirestore.instance
                  .collection('announcements')
                  .orderBy('createdAt', descending: true)
                  .snapshots(),
              builder: (context, snapshot) {
                if (snapshot.hasError) {
                  return const _EmptyState(
                    title: 'Unable to load alerts',
                    subtitle: 'Check Firestore indexes and the announcements collection.',
                  );
                }

                final docs = (snapshot.data?.docs ?? const [])
                    .where((doc) => doc.data()['type']?.toString() == 'alert')
                    .toList();
                if (docs.isEmpty) {
                  return const _EmptyState(
                    title: 'No active alerts',
                    subtitle: 'Typhoon updates and evacuation notices will appear here.',
                  );
                }

                return ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: docs.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final data = docs[index].data();
                    return _AlertCard(
                      title: data['title']?.toString() ?? 'Untitled alert',
                      message: data['message']?.toString() ?? 'No details provided',
                      priority: data['priority']?.toString() ?? 'medium',
                    );
                  },
                );
              },
            ),
    );
  }
}

class _AlertCard extends StatelessWidget {
  const _AlertCard({required this.title, required this.message, required this.priority});

  final String title;
  final String message;
  final String priority;

  @override
  Widget build(BuildContext context) {
    final color = switch (priority) {
      'critical' => const Color(0xFFB42318),
      'high' => const Color(0xFFF04438),
      'medium' => const Color(0xFFF79009),
      _ => const Color(0xFF0C5B7D),
    };

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: const Color(0xFFE3EAF2)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(width: 10, height: 10, margin: const EdgeInsets.only(top: 6), decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                const SizedBox(height: 6),
                Text(message, style: const TextStyle(color: Color(0xFF667085), height: 1.4)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  const _EmptyState({required this.title, required this.subtitle});

  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.notifications_none, size: 48, color: Color(0xFF0C5B7D)),
            const SizedBox(height: 12),
            Text(title, textAlign: TextAlign.center, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            Text(subtitle, textAlign: TextAlign.center, style: const TextStyle(color: Color(0xFF667085), height: 1.4)),
          ],
        ),
      ),
    );
  }
}
