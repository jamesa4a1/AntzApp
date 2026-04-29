import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

class TransparencyScreen extends StatelessWidget {
  const TransparencyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Transparency Board')),
      body: Firebase.apps.isEmpty
          ? const _EmptyState(
              title: 'Connect Firebase to publish ordinances and biddings',
              subtitle: 'This board will read from the announcements collection.',
            )
          : StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
              stream: FirebaseFirestore.instance
                  .collection('announcements')
                  .orderBy('createdAt', descending: true)
                  .snapshots(),
              builder: (context, snapshot) {
                if (snapshot.hasError) {
                  return const _EmptyState(
                    title: 'Unable to load transparency notices',
                    subtitle: 'Check Firestore indexes and collection permissions.',
                  );
                }

                final docs = (snapshot.data?.docs ?? const [])
                    .where((doc) {
                      final type = doc.data()['type']?.toString();
                      return type == 'ordinance' || type == 'bidding';
                    })
                    .toList();
                if (docs.isEmpty) {
                  return const _EmptyState(
                    title: 'No public notices yet',
                    subtitle: 'Ordinances and bid postings will appear here.',
                  );
                }

                return ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: docs.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final data = docs[index].data();
                    return _NoticeCard(
                      title: data['title']?.toString() ?? 'Untitled notice',
                      message: data['message']?.toString() ?? 'No description available',
                      type: data['type']?.toString() ?? 'ordinance',
                    );
                  },
                );
              },
            ),
    );
  }
}

class _NoticeCard extends StatelessWidget {
  const _NoticeCard({required this.title, required this.message, required this.type});

  final String title;
  final String message;
  final String type;

  @override
  Widget build(BuildContext context) {
    final label = type == 'bidding' ? 'Public Bidding' : 'Ordinance';

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: const Color(0xFFE3EAF2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(color: Color(0xFF0C5B7D), fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
          const SizedBox(height: 6),
          Text(message, style: const TextStyle(color: Color(0xFF667085), height: 1.4)),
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
            const Icon(Icons.gavel_outlined, size: 48, color: Color(0xFF0C5B7D)),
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
