import 'dart:typed_data';

import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

class ReportFormScreen extends StatefulWidget {
  const ReportFormScreen({super.key});

  @override
  State<ReportFormScreen> createState() => _ReportFormScreenState();
}

class _ReportFormScreenState extends State<ReportFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final _titleController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _barangayController = TextEditingController();
  final _categoryController = TextEditingController(text: 'garbage');
  final _imagePicker = ImagePicker();

  final List<XFile> _selectedPhotos = [];

  bool _submitting = false;

  @override
  void dispose() {
    _titleController.dispose();
    _descriptionController.dispose();
    _barangayController.dispose();
    _categoryController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Citizen Reporting')),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
                    if (Firebase.apps.isEmpty)
                      const Padding(
                        padding: EdgeInsets.only(bottom: 16),
                        child: _BannerNote(
                          title: 'Firebase is not connected yet',
                          subtitle: 'Connect the project before submitting citizen reports.',
                        ),
                      ),
              _HeroCard(
                title: 'File an e-Sumbong',
                subtitle: 'Capture the issue, attach photos, and send the report to the correct office.',
              ),
              const SizedBox(height: 20),
              Form(
                key: _formKey,
                child: Column(
                  children: [
                    _Field(
                      controller: _titleController,
                      label: 'Issue title',
                      hint: 'Broken streetlight near the barangay hall',
                      validator: (value) => value == null || value.trim().isEmpty ? 'Enter a title' : null,
                    ),
                    const SizedBox(height: 14),
                    _Field(
                      controller: _descriptionController,
                      label: 'Description',
                      hint: 'Describe what happened and when it was noticed',
                      maxLines: 5,
                      validator: (value) => value == null || value.trim().length < 10 ? 'Add more details' : null,
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Expanded(
                          child: _Field(
                            controller: _barangayController,
                            label: 'Barangay',
                            hint: 'San Roque',
                            validator: (value) => value == null || value.trim().isEmpty ? 'Required' : null,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: _Field(
                            controller: _categoryController,
                            label: 'Category',
                            hint: 'garbage',
                            validator: (value) => value == null || value.trim().isEmpty ? 'Required' : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    _AttachmentCard(
                      title: 'Photo evidence',
                      subtitle: 'Attach one or more images. Files are uploaded to Firebase Storage.',
                      actionLabel: 'Choose photos',
                      onPressed: _submitting ? null : _pickPhotos,
                      children: _selectedPhotos.isEmpty
                          ? const [
                              Text(
                                'No photos selected yet.',
                                style: TextStyle(color: Color(0xFF667085), height: 1.4),
                              ),
                            ]
                          : _selectedPhotos
                              .map(
                                (photo) => Padding(
                                  padding: const EdgeInsets.only(top: 8),
                                  child: _PhotoChip(label: photo.name),
                                ),
                              )
                              .toList(),
                    ),
                    const SizedBox(height: 12),
                    _InfoTile(
                      icon: Icons.gps_fixed,
                      title: 'GPS location',
                      subtitle: 'Capture coordinates from device location before submission.',
                    ),
                    const SizedBox(height: 20),
                    SizedBox(
                      width: double.infinity,
                      child: FilledButton(
                        onPressed: _submitting ? null : _submit,
                        child: Padding(
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          child: _submitting
                              ? const SizedBox(
                                  width: 18,
                                  height: 18,
                                  child: CircularProgressIndicator(strokeWidth: 2),
                                )
                              : const Text('Submit report'),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Reports are stored in Firestore and any attached photos are uploaded to Firebase Storage.',
                      style: TextStyle(color: Color(0xFF667085), height: 1.4),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _pickPhotos() async {
    final photos = await _imagePicker.pickMultiImage(imageQuality: 85);
    if (!mounted) return;

    setState(() {
      _selectedPhotos
        ..clear()
        ..addAll(photos);
    });
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    if (Firebase.apps.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Connect Firebase before submitting reports.')),
      );
      return;
    }

    final user = FirebaseAuth.instance.currentUser;
    if (user == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please sign in before submitting a report.')),
      );
      return;
    }

    setState(() => _submitting = true);

    try {
      final reportRef = FirebaseFirestore.instance.collection('reports').doc();
      await reportRef.set({
        'userId': user.uid,
        'category': _categoryController.text.trim(),
        'title': _titleController.text.trim(),
        'description': _descriptionController.text.trim(),
        'barangay': _barangayController.text.trim(),
        'location': const GeoPoint(0, 0),
        'photoUrls': <String>[],
        'status': 'new',
        'assignedDepartment': null,
        'createdAt': FieldValue.serverTimestamp(),
      });

      final photoUrls = await _uploadPhotos(
        userId: user.uid,
        reportId: reportRef.id,
        photos: _selectedPhotos,
      );

      if (photoUrls.isNotEmpty) {
        await reportRef.update({'photoUrls': photoUrls});
      }

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Report submitted successfully')),
      );
      Navigator.of(context).pop();
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Unable to submit report: $error')),
      );
    } finally {
      if (mounted) {
        setState(() => _submitting = false);
      }
    }
  }

  Future<List<String>> _uploadPhotos({
    required String userId,
    required String reportId,
    required List<XFile> photos,
  }) async {
    final urls = <String>[];

    for (var index = 0; index < photos.length; index++) {
      final photo = photos[index];
      final bytes = await photo.readAsBytes();
      final fileName = '${DateTime.now().microsecondsSinceEpoch}_$index.jpg';
      final ref = FirebaseStorage.instance.ref().child('reports/$userId/$reportId/$fileName');
      await ref.putData(
        Uint8List.fromList(bytes),
        SettableMetadata(contentType: 'image/jpeg'),
      );
      urls.add(await ref.getDownloadURL());
    }

    return urls;
  }
}

class _HeroCard extends StatelessWidget {
  const _HeroCard({required this.title, required this.subtitle});

  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF0C5B7D), Color(0xFF16A085)],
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

class _Field extends StatelessWidget {
  const _Field({
    required this.controller,
    required this.label,
    required this.hint,
    required this.validator,
    this.maxLines = 1,
  });

  final TextEditingController controller;
  final String label;
  final String hint;
  final String? Function(String?) validator;
  final int maxLines;

  @override
  Widget build(BuildContext context) {
    return TextFormField(
      controller: controller,
      maxLines: maxLines,
      validator: validator,
      decoration: InputDecoration(
        labelText: label,
        hintText: hint,
      ),
    );
  }
}

class _AttachmentCard extends StatelessWidget {
  const _AttachmentCard({
    required this.title,
    required this.subtitle,
    required this.actionLabel,
    required this.onPressed,
    required this.children,
  });

  final String title;
  final String subtitle;
  final String actionLabel;
  final VoidCallback? onPressed;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFFE3EAF2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.photo_camera_outlined, color: Color(0xFF0C5B7D)),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: const TextStyle(fontWeight: FontWeight.w800, color: Color(0xFF101828))),
                    const SizedBox(height: 4),
                    Text(subtitle, style: const TextStyle(color: Color(0xFF667085), height: 1.4)),
                  ],
                ),
              ),
              TextButton(
                onPressed: onPressed,
                child: Text(actionLabel),
              ),
            ],
          ),
          if (children.isNotEmpty) ...[
            const SizedBox(height: 10),
            ...children,
          ],
        ],
      ),
    );
  }
}

class _InfoTile extends StatelessWidget {
  const _InfoTile({required this.icon, required this.title, required this.subtitle});

  final IconData icon;
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFFE3EAF2)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: const Color(0xFF0C5B7D)),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.w700, color: Color(0xFF101828))),
                const SizedBox(height: 4),
                Text(subtitle, style: const TextStyle(color: Color(0xFF667085), height: 1.4)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _PhotoChip extends StatelessWidget {
  const _PhotoChip({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: const Color(0xFFF7FAFC),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFE3EAF2)),
      ),
      child: Text(
        label,
        style: const TextStyle(color: Color(0xFF334E68), fontWeight: FontWeight.w600),
      ),
    );
  }
}

class _BannerNote extends StatelessWidget {
  const _BannerNote({required this.title, required this.subtitle});

  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFFFFF4E6),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFFF2C94C).withOpacity(0.35)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.w800, color: Color(0xFF7A4E00))),
          const SizedBox(height: 4),
          Text(subtitle, style: const TextStyle(color: Color(0xFF8A6B3D), height: 1.4)),
        ],
      ),
    );
  }
}
