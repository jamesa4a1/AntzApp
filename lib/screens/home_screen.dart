import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

import 'alerts_screen.dart';
import 'admin_dashboard_screen.dart';
import 'report_form_screen.dart';
import 'services_screen.dart';
import 'transparency_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('San Isidro App'),
        actions: [
          IconButton(
            tooltip: 'Sign out',
            icon: const Icon(Icons.logout_outlined),
            onPressed: () async {
              await FirebaseAuth.instance.signOut();
            },
          ),
        ],
      ),
      body: SafeArea(
        child: CustomScrollView(
          slivers: [
            SliverToBoxAdapter(child: _Header()),
            SliverPadding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
              sliver: SliverList(
                delegate: SliverChildListDelegate(
                  [
                    const SizedBox(height: 12),
                    _QuickActions(
                      actions: [
                        _QuickAction(
                          icon: Icons.report_problem_outlined,
                          label: 'Report Issue',
                          subtitle: 'e-Sumbong with photo and GPS',
                          onTap: () => _open(context, const ReportFormScreen()),
                        ),
                        _QuickAction(
                          icon: Icons.receipt_long_outlined,
                          label: 'Online Services',
                          subtitle: 'Permits, tax, registry',
                          onTap: () => _open(context, const ServicesScreen()),
                        ),
                        _QuickAction(
                          icon: Icons.notifications_active_outlined,
                          label: 'Emergency Alerts',
                          subtitle: 'Realtime typhoon feed',
                          onTap: () => _open(context, const AlertsScreen()),
                        ),
                        _QuickAction(
                          icon: Icons.account_balance_outlined,
                          label: 'Transparency',
                          subtitle: 'Ordinances and biddings',
                          onTap: () => _open(context, const TransparencyScreen()),
                        ),
                        _QuickAction(
                          icon: Icons.admin_panel_settings_outlined,
                          label: 'Staff Dashboard',
                          subtitle: 'Queue, status, and map preview',
                          onTap: () => _open(context, const AdminDashboardScreen()),
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    _SectionTitle(
                      title: 'Core Services',
                      subtitle: 'Everything citizens need should be one tap away.',
                    ),
                    const SizedBox(height: 12),
                    const _FeatureGrid(),
                    const SizedBox(height: 20),
                    _SectionTitle(
                      title: 'Live Announcements',
                      subtitle: 'Realtime feed for alerts, ordinances, and service notices.',
                    ),
                    const SizedBox(height: 12),
                    const _LiveAnnouncementsCard(),
                    const SizedBox(height: 20),
                    _SectionTitle(
                      title: 'Next Steps',
                      subtitle: 'Wire these pieces up once Firebase is connected.',
                    ),
                    const SizedBox(height: 12),
                    const _ChecklistCard(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _open(BuildContext context, Widget screen) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(builder: (_) => screen),
    );
  }
}

class _Header extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF0C5B7D), Color(0xFF16A085)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(28),
        boxShadow: const [
          BoxShadow(
            color: Color(0x1F0C5B7D),
            blurRadius: 24,
            offset: Offset(0, 12),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'San Isidro App',
            style: TextStyle(
              color: Colors.white,
              fontSize: 30,
              fontWeight: FontWeight.w800,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Digital gateway for citizens. Online, real-time, and ready for PWA deployment.',
            style: TextStyle(
              color: Colors.white.withOpacity(0.88),
              fontSize: 15,
              height: 1.4,
            ),
          ),
          const SizedBox(height: 18),
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: const [
              _StatusChip(label: 'Realtime Ready'),
              _StatusChip(label: 'Firebase First'),
              _StatusChip(label: 'PWA Friendly'),
            ],
          ),
        ],
      ),
    );
  }
}

class _StatusChip extends StatelessWidget {
  const _StatusChip({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Chip(
      label: Text(label),
      side: BorderSide.none,
      backgroundColor: Colors.white.withOpacity(0.18),
      labelStyle: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700),
    );
  }
}

class _QuickActions extends StatelessWidget {
  const _QuickActions({required this.actions});

  final List<_QuickAction> actions;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 12,
      runSpacing: 12,
      children: actions
          .map(
            (action) => SizedBox(
              width: (MediaQuery.of(context).size.width - 44) / 2,
              child: _QuickActionCard(action: action),
            ),
          )
          .toList(),
    );
  }
}

class _QuickAction {
  const _QuickAction({
    required this.icon,
    required this.label,
    required this.subtitle,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final String subtitle;
  final VoidCallback onTap;
}

class _QuickActionCard extends StatelessWidget {
  const _QuickActionCard({required this.action});

  final _QuickAction action;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      borderRadius: BorderRadius.circular(22),
      elevation: 0,
      child: InkWell(
        borderRadius: BorderRadius.circular(22),
        onTap: action.onTap,
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(22),
            border: Border.all(color: const Color(0xFFE3EAF2)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFFEAF5F9),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Icon(action.icon, color: const Color(0xFF0C5B7D)),
              ),
              const SizedBox(height: 16),
              Text(
                action.label,
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w800,
                  color: Color(0xFF0D1B2A),
                ),
              ),
              const SizedBox(height: 6),
              Text(
                action.subtitle,
                style: const TextStyle(
                  color: Color(0xFF52606D),
                  height: 1.35,
                  fontSize: 12.5,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SectionTitle extends StatelessWidget {
  const _SectionTitle({required this.title, required this.subtitle});

  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.w800,
                color: const Color(0xFF0D1B2A),
              ),
        ),
        const SizedBox(height: 4),
        Text(
          subtitle,
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: const Color(0xFF52606D),
                height: 1.4,
              ),
        ),
      ],
    );
  }
}

class _FeatureGrid extends StatelessWidget {
  const _FeatureGrid();

  @override
  Widget build(BuildContext context) {
    final items = <_FeatureItem>[
      const _FeatureItem(
        icon: Icons.report_problem_outlined,
        title: 'Citizen Reporting',
        description: 'Upload photos and GPS-tagged issues with one form.',
      ),
      const _FeatureItem(
        icon: Icons.receipt_long_outlined,
        title: 'Online Services',
        description: 'Business permits, tax view, and civil registry requests.',
      ),
      const _FeatureItem(
        icon: Icons.notifications_active_outlined,
        title: 'Emergency Alerts',
        description: 'Realtime typhoon, evacuation, and safety notifications.',
      ),
      const _FeatureItem(
        icon: Icons.account_balance_outlined,
        title: 'Transparency Board',
        description: 'Ordinances, biddings, and public notices in one feed.',
      ),
      const _FeatureItem(
        icon: Icons.admin_panel_settings_outlined,
        title: 'Staff Dashboard',
        description: 'Track reports, priorities, and the response queue.',
      ),
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: items.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 12,
        crossAxisSpacing: 12,
        childAspectRatio: 0.92,
      ),
      itemBuilder: (context, index) => _FeatureCard(item: items[index]),
    );
  }
}

class _FeatureItem {
  const _FeatureItem({required this.icon, required this.title, required this.description});

  final IconData icon;
  final String title;
  final String description;
}

class _FeatureCard extends StatelessWidget {
  const _FeatureCard({required this.item});

  final _FeatureItem item;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: const Color(0xFFE3EAF2)),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0D0D1B2A),
            blurRadius: 18,
            offset: Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: const Color(0xFFEAF5F9),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Icon(item.icon, color: const Color(0xFF0C5B7D)),
          ),
          const Spacer(),
          Text(
            item.title,
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w800,
              color: Color(0xFF0D1B2A),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            item.description,
            style: const TextStyle(
              color: Color(0xFF52606D),
              height: 1.35,
              fontSize: 13,
            ),
          ),
        ],
      ),
    );
  }
}

class _LiveAnnouncementsCard extends StatelessWidget {
  const _LiveAnnouncementsCard();

  @override
  Widget build(BuildContext context) {
    if (Firebase.apps.isEmpty) {
      return _FallbackFeed(
        title: 'Firebase is not connected yet',
        items: const [
          'Connect Firebase to see live typhoon and evacuation notices.',
          'Create the announcements collection for ordinances and biddings.',
          'Use Cloud Functions to fan out alerts to residents in real time.',
        ],
      );
    }

    final stream = FirebaseFirestore.instance
        .collection('announcements')
        .orderBy('createdAt', descending: true)
        .limit(5)
        .snapshots();

    return StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
      stream: stream,
      builder: (context, snapshot) {
        if (snapshot.hasError) {
          return _FallbackFeed(
            title: 'Unable to load announcements',
            items: const [
              'Check Firestore rules and confirm the announcements collection exists.',
            ],
          );
        }

        if (!snapshot.hasData || snapshot.data!.docs.isEmpty) {
          return _FallbackFeed(
            title: 'No live announcements yet',
            items: const [
              'Add emergency updates, ordinances, and bidding notices here.',
            ],
          );
        }

        final docs = snapshot.data!.docs;
        return _FallbackFeed(
          title: 'Live city updates',
          items: docs
              .map(
                (doc) => doc.data()['title']?.toString() ?? 'Untitled announcement',
              )
              .toList(),
        );
      },
    );
  }
}

class _FallbackFeed extends StatelessWidget {
  const _FallbackFeed({required this.title, required this.items});

  final String title;
  final List<String> items;

  @override
  Widget build(BuildContext context) {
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
          Text(
            title,
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w800,
              color: Color(0xFF0D1B2A),
            ),
          ),
          const SizedBox(height: 12),
          ...items.map(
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
                      style: const TextStyle(
                        color: Color(0xFF334E68),
                        height: 1.4,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ChecklistCard extends StatelessWidget {
  const _ChecklistCard();

  @override
  Widget build(BuildContext context) {
    final steps = [
      'Create the Firebase project and enable Email/Password Auth, Firestore, Storage, Hosting, and Messaging.',
      'Assign staff custom claims so the dashboard can open privileged queues safely.',
      'Seed the San Isidro barangay list, department names, and announcement feed.',
      'Deploy the PWA first, then package native apps after the workflow is stable.',
    ];

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: const Color(0xFFE3EAF2)),
      ),
      child: Column(
        children: steps
            .map(
              (step) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(Icons.check_circle, color: Color(0xFF0C5B7D), size: 20),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        step,
                        style: const TextStyle(
                          color: Color(0xFF334E68),
                          height: 1.4,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            )
            .toList(),
      ),
    );
  }
}
