import 'package:flutter/material.dart';

class ServicesScreen extends StatelessWidget {
  const ServicesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final services = const [
      _ServiceItem(
        icon: Icons.storefront_outlined,
        title: 'Business Permits',
        description: 'Start an application, upload requirements, and track approvals.',
      ),
      _ServiceItem(
        icon: Icons.payments_outlined,
        title: 'Real Property Tax',
        description: 'View assessed property tax, due dates, and payment history.',
      ),
      _ServiceItem(
        icon: Icons.description_outlined,
        title: 'Civil Registry',
        description: 'Request birth, marriage, and death certificates online.',
      ),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('Online Services')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _HeroCard(
            title: 'San Isidro Online Services',
            subtitle: 'Move paperwork online so residents do not need to queue at City Hall.',
          ),
          const SizedBox(height: 16),
          ...services.map((service) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: _ServiceCard(item: service),
              )),
        ],
      ),
    );
  }
}

class _ServiceItem {
  const _ServiceItem({required this.icon, required this.title, required this.description});

  final IconData icon;
  final String title;
  final String description;
}

class _ServiceCard extends StatelessWidget {
  const _ServiceCard({required this.item});

  final _ServiceItem item;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: const Color(0xFFE3EAF2)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: const Color(0xFFEAF5F9),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Icon(item.icon, color: const Color(0xFF0C5B7D)),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(item.title, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
                const SizedBox(height: 6),
                Text(item.description, style: const TextStyle(color: Color(0xFF667085), height: 1.4)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _HeroCard extends StatelessWidget {
  const _HeroCard({required this.title, required this.subtitle});

  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Container(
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
          Text(title, style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.w800)),
          const SizedBox(height: 8),
          Text(subtitle, style: TextStyle(color: Colors.white.withOpacity(0.9), height: 1.4)),
        ],
      ),
    );
  }
}
