import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

class AdminDashboardScreen extends StatelessWidget {
  const AdminDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    if (Firebase.apps.isEmpty) {
      return Scaffold(
        appBar: AppBar(title: const Text('Staff Dashboard')),
        body: const Center(
          child: Padding(
            padding: EdgeInsets.all(24),
            child: Text(
              'Connect Firebase before opening the staff dashboard.',
              textAlign: TextAlign.center,
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Staff Dashboard')),
      body: SafeArea(
        child: FutureBuilder<Map<String, dynamic>>(
          future: _loadRole(),
          builder: (context, roleSnapshot) {
            if (roleSnapshot.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            }

            if (roleSnapshot.hasError) {
              return _EmptyState(
                title: 'Unable to load staff access',
                subtitle: roleSnapshot.error.toString(),
              );
            }

            final isStaff = roleSnapshot.data?['isStaff'] == true;
            final user = FirebaseAuth.instance.currentUser;
            if (user == null) {
              return const _EmptyState(
                title: 'Sign in required',
                subtitle: 'Use a Firebase account to view staff operations.',
              );
            }

            if (!isStaff) {
              return const _EmptyState(
                title: 'Staff access is restricted',
                subtitle: 'Assign the isStaff custom claim to this account to unlock the dashboard.',
              );
            }

            return StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
              stream: FirebaseFirestore.instance
                  .collection('reports')
                  .orderBy('createdAt', descending: true)
                  .limit(50)
                  .snapshots(),
              builder: (context, snapshot) {
                final reports = snapshot.data?.docs ?? const [];
                final openCount = reports.where((doc) => doc.data()['status']?.toString() == 'new').length;
                final reviewCount = reports.where((doc) => doc.data()['status']?.toString() == 'in_review').length;
                final resolvedCount = reports.where((doc) => doc.data()['status']?.toString() == 'resolved').length;

                return ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    _HeaderCard(
                      title: 'Operations command center',
                      subtitle: 'Track incoming reports, priority issues, and department queues in one place.',
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(child: _MetricCard(label: 'Open', value: openCount.toString(), accent: const Color(0xFFF79009))),
                        const SizedBox(width: 12),
                        Expanded(child: _MetricCard(label: 'Review', value: reviewCount.toString(), accent: const Color(0xFF0C5B7D))),
                        const SizedBox(width: 12),
                        Expanded(child: _MetricCard(label: 'Resolved', value: resolvedCount.toString(), accent: const Color(0xFF16A085))),
                      ],
                    ),
                    const SizedBox(height: 16),
                    _MapPreviewCard(reports: reports),
                    const SizedBox(height: 16),
                    Text(
                      'Recent reports',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w900),
                    ),
                    const SizedBox(height: 12),
                    if (snapshot.hasError)
                      const _EmptyState(
                        title: 'Unable to load reports',
                        subtitle: 'Check Firestore rules and indexes for the reports collection.',
                      )
                    else if (!snapshot.hasData || reports.isEmpty)
                      const _EmptyState(
                        title: 'No reports yet',
                        subtitle: 'Citizen submissions will appear here as they come in.',
                      )
                    else
                      ...reports.map(
                        (doc) {
                          final data = doc.data();
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: _ReportTile(
                              title: data['title']?.toString() ?? 'Untitled report',
                              category: data['category']?.toString() ?? 'general',
                              barangay: data['barangay']?.toString() ?? 'Unknown barangay',
                              status: data['status']?.toString() ?? 'new',
                              note: data['description']?.toString() ?? 'No description provided',
                            ),
                          );
                        },
                      ),
                  ],
                );
              },
            );
          },
        ),
      ),
    );
  }

  Future<Map<String, dynamic>> _loadRole() async {
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) {
      return {'isStaff': false};
    }

    final token = await user.getIdTokenResult(true);
    final claims = token.claims ?? const <String, dynamic>{};
    final isStaff = claims['isStaff'] == true || claims['isAdmin'] == true;
    return {'isStaff': isStaff};
  }
}

class _HeaderCard extends StatelessWidget {
  const _HeaderCard({required this.title, required this.subtitle});

  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF102A43), Color(0xFF0C5B7D)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(28),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.w900)),
          const SizedBox(height: 8),
          Text(subtitle, style: TextStyle(color: Colors.white.withOpacity(0.9), height: 1.45)),
        ],
      ),
    );
  }
}

class _MetricCard extends StatelessWidget {
  const _MetricCard({required this.label, required this.value, required this.accent});

  final String label;
  final String value;
  final Color accent;

  @override
  Widget build(BuildContext context) {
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
          Text(value, style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: accent)),
          const SizedBox(height: 6),
          Text(label, style: const TextStyle(color: Color(0xFF667085), fontWeight: FontWeight.w700)),
        ],
      ),
    );
  }
}

class _MapPreviewCard extends StatelessWidget {
  const _MapPreviewCard({required this.reports});

  final List<QueryDocumentSnapshot<Map<String, dynamic>>> reports;

  @override
  Widget build(BuildContext context) {
    final geoReports = reports.where((doc) => doc.data()['location'] is GeoPoint).toList();

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: const Color(0xFFE3EAF2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Response map preview',
            style: TextStyle(fontSize: 17, fontWeight: FontWeight.w900, color: Color(0xFF0D1B2A)),
          ),
          const SizedBox(height: 10),
          Container(
            height: 180,
            width: double.infinity,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFFEAF5F9), Color(0xFFF7FBFD)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: const Color(0xFFD8E7F1)),
            ),
            child: Stack(
              children: [
                Positioned(
                  left: 20,
                  top: 24,
                  child: _Marker(label: 'Brgy. Center', color: const Color(0xFF0C5B7D)),
                ),
                Positioned(
                  right: 28,
                  top: 48,
                  child: _Marker(label: 'Priority queue', color: const Color(0xFF16A085)),
                ),
                Positioned(
                  left: 52,
                  bottom: 26,
                  child: _Marker(label: '${geoReports.length} geo-tagged', color: const Color(0xFFF79009)),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          Text(
            'Map integration can be connected to Google Maps or FlutterFlow later. For now, this dashboard keeps the response queue visible.',
            style: const TextStyle(color: Color(0xFF667085), height: 1.45),
          ),
        ],
      ),
    );
  }
}

class _Marker extends StatelessWidget {
  const _Marker({required this.label, required this.color});

  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: color.withOpacity(0.25)),
        boxShadow: const [
          BoxShadow(
            color: Color(0x120D1B2A),
            blurRadius: 10,
            offset: Offset(0, 6),
          ),
        ],
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(width: 10, height: 10, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
          const SizedBox(width: 8),
          Text(label, style: const TextStyle(fontWeight: FontWeight.w700, color: Color(0xFF0D1B2A))),
        ],
      ),
    );
  }
}

class _ReportTile extends StatelessWidget {
  const _ReportTile({required this.title, required this.category, required this.barangay, required this.status, required this.note});

  final String title;
  final String category;
  final String barangay;
  final String status;
  final String note;

  @override
  Widget build(BuildContext context) {
    final badgeColor = switch (status) {
      'resolved' => const Color(0xFF16A085),
      'in_review' => const Color(0xFFF79009),
      _ => const Color(0xFF0C5B7D),
    };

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
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: Color(0xFF0D1B2A))),
                    const SizedBox(height: 6),
                    Text('$category · $barangay', style: const TextStyle(color: Color(0xFF667085))),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: badgeColor.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Text(status.replaceAll('_', ' ').toUpperCase(), style: TextStyle(color: badgeColor, fontWeight: FontWeight.w800, fontSize: 11)),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(note, style: const TextStyle(color: Color(0xFF334E68), height: 1.45)),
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
            const Icon(Icons.lock_outline, size: 48, color: Color(0xFF0C5B7D)),
            const SizedBox(height: 12),
            Text(title, textAlign: TextAlign.center, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
            const SizedBox(height: 8),
            Text(subtitle, textAlign: TextAlign.center, style: const TextStyle(color: Color(0xFF667085), height: 1.45)),
          ],
        ),
      ),
    );
  }
}
