import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.light,
      systemNavigationBarColor: AppColors.surface,
      systemNavigationBarIconBrightness: Brightness.light,
    ),
  );
  runApp(const Neet2028TrackerApp());
}

class AppColors {
  static const Color background = Color(0xFF0A0E14);
  static const Color surface = Color(0xFF121822);
  static const Color surfaceRaised = Color(0xFF18202D);
  static const Color primary = Color(0xFF00E5FF);
  static const Color accent = Color(0xFF7C4DFF);
  static const Color border = Color(0x14FFFFFF); // white @ 8% opacity
  static const Color textPrimary = Color(0xFFEEF2F7);
  static const Color textMuted = Color(0xFF94A3B8);
  static const Color danger = Color(0xFFFF5C77);
}

enum Subject {
  physics('Physics'),
  physicalChem('Physical Chem'),
  organicChem('Organic Chem'),
  inorganicChem('Inorganic Chem'),
  botany('Botany'),
  zoology('Zoology');

  const Subject(this.label);
  final String label;
}

class SyllabusChapter {
  const SyllabusChapter({
    required this.id,
    required this.title,
    required this.subject,
    required this.classLevel,
    this.isPrerequisite = false,
    this.unlocks,
  });

  final String id;
  final String title;
  final Subject subject;
  final int classLevel;
  final bool isPrerequisite;
  final String? unlocks;
}

class MockTestEntry {
  const MockTestEntry({
    required this.id,
    required this.name,
    required this.dateIso,
    required this.physics,
    required this.chemistry,
    required this.biology,
    required this.note,
  });

  final String id;
  final String name;
  final String dateIso;
  final int physics;
  final int chemistry;
  final int biology;
  final String note;

  int get total => physics + chemistry + biology;

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'name': name,
        'dateIso': dateIso,
        'physics': physics,
        'chemistry': chemistry,
        'biology': biology,
        'total': total,
        'note': note,
      };

  factory MockTestEntry.fromJson(Map<String, dynamic> json) {
    int clampInt(dynamic value, int max) {
      final parsed = value is int ? value : int.tryParse('$value') ?? 0;
      return parsed.clamp(0, max);
    }

    return MockTestEntry(
      id: (json['id'] ?? DateTime.now().microsecondsSinceEpoch.toString()).toString(),
      name: (json['name'] ?? 'Untitled Mock').toString(),
      dateIso: (json['dateIso'] ?? DateTime.now().toIso8601String()).toString(),
      physics: clampInt(json['physics'], 180),
      chemistry: clampInt(json['chemistry'], 180),
      biology: clampInt(json['biology'], 360),
      note: (json['note'] ?? '').toString(),
    );
  }
}

const List<SyllabusChapter> kNeetSyllabus = <SyllabusChapter>[
  // Physics — Class 12
  SyllabusChapter(id: 'phy-12-01', title: 'Electric Charges and Fields', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-02', title: 'Electrostatic Potential and Capacitance', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-03', title: 'Current Electricity', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-04', title: 'Moving Charges and Magnetism', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-05', title: 'Magnetism and Matter', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-06', title: 'Electromagnetic Induction', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-07', title: 'Alternating Current', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-08', title: 'Electromagnetic Waves', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-09', title: 'Ray Optics and Optical Instruments', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-10', title: 'Wave Optics', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-11', title: 'Dual Nature of Radiation and Matter', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-12', title: 'Atoms', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-13', title: 'Nuclei', subject: Subject.physics, classLevel: 12),
  SyllabusChapter(id: 'phy-12-14', title: 'Semiconductor Electronics', subject: Subject.physics, classLevel: 12),

  // Physics — Class 11
  SyllabusChapter(id: 'phy-11-01', title: 'Units, Dimensions and Error Analysis', subject: Subject.physics, classLevel: 11, isPrerequisite: true, unlocks: 'All numerical derivations & formula checks'),
  SyllabusChapter(id: 'phy-11-02', title: 'Basic Maths, Vectors & Motion in a Straight Line', subject: Subject.physics, classLevel: 11, isPrerequisite: true, unlocks: 'Electrostatics, Magnetism & Optics geometry'),
  SyllabusChapter(id: 'phy-11-03', title: 'Motion in a Plane', subject: Subject.physics, classLevel: 11, isPrerequisite: true, unlocks: 'Charge trajectory in E & B fields'),
  SyllabusChapter(id: 'phy-11-04', title: 'Laws of Motion', subject: Subject.physics, classLevel: 11, isPrerequisite: true, unlocks: 'Force balance in Electrostatics & EMI'),
  SyllabusChapter(id: 'phy-11-05', title: 'Work, Energy and Power', subject: Subject.physics, classLevel: 11, isPrerequisite: true, unlocks: 'Electric Potential, Dual Nature & Atoms'),
  SyllabusChapter(id: 'phy-11-06', title: 'System of Particles and Rotational Motion', subject: Subject.physics, classLevel: 11),
  SyllabusChapter(id: 'phy-11-07', title: 'Gravitation', subject: Subject.physics, classLevel: 11, isPrerequisite: true, unlocks: 'Direct analog for Electrostatics formulas'),
  SyllabusChapter(id: 'phy-11-08', title: 'Mechanical Properties of Solids', subject: Subject.physics, classLevel: 11),
  SyllabusChapter(id: 'phy-11-09', title: 'Mechanical Properties of Fluids', subject: Subject.physics, classLevel: 11),
  SyllabusChapter(id: 'phy-11-10', title: 'Thermal Properties of Matter', subject: Subject.physics, classLevel: 11),
  SyllabusChapter(id: 'phy-11-11', title: 'Thermodynamics (Physics)', subject: Subject.physics, classLevel: 11),
  SyllabusChapter(id: 'phy-11-12', title: 'Kinetic Theory of Gases', subject: Subject.physics, classLevel: 11),
  SyllabusChapter(id: 'phy-11-13', title: 'Oscillations (SHM)', subject: Subject.physics, classLevel: 11, isPrerequisite: true, unlocks: 'Alternating Current & LC oscillations'),
  SyllabusChapter(id: 'phy-11-14', title: 'Waves', subject: Subject.physics, classLevel: 11, isPrerequisite: true, unlocks: 'Wave Optics (Interference & Diffraction)'),

  // Physical Chemistry — Class 12
  SyllabusChapter(id: 'pchem-12-01', title: 'Solutions', subject: Subject.physicalChem, classLevel: 12),
  SyllabusChapter(id: 'pchem-12-02', title: 'Electrochemistry', subject: Subject.physicalChem, classLevel: 12),
  SyllabusChapter(id: 'pchem-12-03', title: 'Chemical Kinetics', subject: Subject.physicalChem, classLevel: 12),

  // Physical Chemistry — Class 11
  SyllabusChapter(id: 'pchem-11-01', title: 'Some Basic Concepts of Chemistry (Mole Concept)', subject: Subject.physicalChem, classLevel: 11, isPrerequisite: true, unlocks: 'Solutions, Electrochemistry & Stoichiometry'),
  SyllabusChapter(id: 'pchem-11-02', title: 'Structure of Atom', subject: Subject.physicalChem, classLevel: 11, isPrerequisite: true, unlocks: 'Dual Nature, Atoms & Coordination bonding'),
  SyllabusChapter(id: 'pchem-11-03', title: 'Chemical Thermodynamics', subject: Subject.physicalChem, classLevel: 11, isPrerequisite: true, unlocks: 'Nernst equation & Gibbs free energy'),
  SyllabusChapter(id: 'pchem-11-04', title: 'Equilibrium (Chemical & Ionic)', subject: Subject.physicalChem, classLevel: 11, isPrerequisite: true, unlocks: 'Electrochemistry & Kinetics rate laws'),
  SyllabusChapter(id: 'pchem-11-05', title: 'Redox Reactions', subject: Subject.physicalChem, classLevel: 11, isPrerequisite: true, unlocks: 'Electrochemical cells & d/f-Block reactions'),

  // Organic Chemistry — Class 12
  SyllabusChapter(id: 'ochem-12-01', title: 'Haloalkanes and Haloarenes', subject: Subject.organicChem, classLevel: 12),
  SyllabusChapter(id: 'ochem-12-02', title: 'Alcohols, Phenols and Ethers', subject: Subject.organicChem, classLevel: 12),
  SyllabusChapter(id: 'ochem-12-03', title: 'Aldehydes, Ketones and Carboxylic Acids', subject: Subject.organicChem, classLevel: 12),
  SyllabusChapter(id: 'ochem-12-04', title: 'Amines', subject: Subject.organicChem, classLevel: 12),
  SyllabusChapter(id: 'ochem-12-05', title: 'Biomolecules (Chemistry)', subject: Subject.organicChem, classLevel: 12),

  // Organic Chemistry — Class 11
  SyllabusChapter(id: 'ochem-11-01', title: 'Organic Chemistry: Basic Principles & GOC', subject: Subject.organicChem, classLevel: 11, isPrerequisite: true, unlocks: 'Every Class 12 reaction mechanism'),
  SyllabusChapter(id: 'ochem-11-02', title: 'Hydrocarbons', subject: Subject.organicChem, classLevel: 11, isPrerequisite: true, unlocks: 'Haloalkanes, Alcohols & Carbonyl conversions'),

  // Inorganic Chemistry — Class 12
  SyllabusChapter(id: 'ichem-12-01', title: 'The p-Block Elements (Groups 15-18)', subject: Subject.inorganicChem, classLevel: 12),
  SyllabusChapter(id: 'ichem-12-02', title: 'The d- and f-Block Elements', subject: Subject.inorganicChem, classLevel: 12),
  SyllabusChapter(id: 'ichem-12-03', title: 'Coordination Compounds', subject: Subject.inorganicChem, classLevel: 12),

  // Inorganic Chemistry — Class 11
  SyllabusChapter(id: 'ichem-11-01', title: 'Classification of Elements and Periodicity', subject: Subject.inorganicChem, classLevel: 11, isPrerequisite: true, unlocks: 'p-Block & d/f-Block trends'),
  SyllabusChapter(id: 'ichem-11-02', title: 'Chemical Bonding and Molecular Structure', subject: Subject.inorganicChem, classLevel: 11, isPrerequisite: true, unlocks: 'Coordination Compounds & Hybridization'),
  SyllabusChapter(id: 'ichem-11-03', title: 'The p-Block Elements (Groups 13-14)', subject: Subject.inorganicChem, classLevel: 11),

  // Botany — Class 12
  SyllabusChapter(id: 'bot-12-01', title: 'Sexual Reproduction in Flowering Plants', subject: Subject.botany, classLevel: 12),
  SyllabusChapter(id: 'bot-12-02', title: 'Principles of Inheritance and Variation', subject: Subject.botany, classLevel: 12),
  SyllabusChapter(id: 'bot-12-03', title: 'Molecular Basis of Inheritance', subject: Subject.botany, classLevel: 12),
  SyllabusChapter(id: 'bot-12-04', title: 'Microbes in Human Welfare', subject: Subject.botany, classLevel: 12),
  SyllabusChapter(id: 'bot-12-05', title: 'Organisms and Populations', subject: Subject.botany, classLevel: 12),
  SyllabusChapter(id: 'bot-12-06', title: 'Ecosystem', subject: Subject.botany, classLevel: 12),
  SyllabusChapter(id: 'bot-12-07', title: 'Biodiversity and Conservation', subject: Subject.botany, classLevel: 12),

  // Botany — Class 11
  SyllabusChapter(id: 'bot-11-01', title: 'The Living World', subject: Subject.botany, classLevel: 11),
  SyllabusChapter(id: 'bot-11-02', title: 'Biological Classification', subject: Subject.botany, classLevel: 11),
  SyllabusChapter(id: 'bot-11-03', title: 'Plant Kingdom', subject: Subject.botany, classLevel: 11),
  SyllabusChapter(id: 'bot-11-04', title: 'Morphology of Flowering Plants', subject: Subject.botany, classLevel: 11),
  SyllabusChapter(id: 'bot-11-05', title: 'Anatomy of Flowering Plants', subject: Subject.botany, classLevel: 11),
  SyllabusChapter(id: 'bot-11-06', title: 'Cell: The Unit of Life', subject: Subject.botany, classLevel: 11, isPrerequisite: true, unlocks: 'Molecular Basis of Inheritance & Biotech'),
  SyllabusChapter(id: 'bot-11-07', title: 'Cell Cycle and Cell Division', subject: Subject.botany, classLevel: 11, isPrerequisite: true, unlocks: 'Meiosis, Gametogenesis & Genetics'),
  SyllabusChapter(id: 'bot-11-08', title: 'Photosynthesis in Higher Plants', subject: Subject.botany, classLevel: 11),
  SyllabusChapter(id: 'bot-11-09', title: 'Respiration in Plants', subject: Subject.botany, classLevel: 11),
  SyllabusChapter(id: 'bot-11-10', title: 'Plant Growth and Development', subject: Subject.botany, classLevel: 11),

  // Zoology — Class 12
  SyllabusChapter(id: 'zoo-12-01', title: 'Human Reproduction', subject: Subject.zoology, classLevel: 12),
  SyllabusChapter(id: 'zoo-12-02', title: 'Reproductive Health', subject: Subject.zoology, classLevel: 12),
  SyllabusChapter(id: 'zoo-12-03', title: 'Evolution', subject: Subject.zoology, classLevel: 12),
  SyllabusChapter(id: 'zoo-12-04', title: 'Human Health and Disease', subject: Subject.zoology, classLevel: 12),
  SyllabusChapter(id: 'zoo-12-05', title: 'Biotechnology: Principles and Processes', subject: Subject.zoology, classLevel: 12),
  SyllabusChapter(id: 'zoo-12-06', title: 'Biotechnology and Its Applications', subject: Subject.zoology, classLevel: 12),

  // Zoology — Class 11
  SyllabusChapter(id: 'zoo-11-01', title: 'Animal Kingdom', subject: Subject.zoology, classLevel: 11),
  SyllabusChapter(id: 'zoo-11-02', title: 'Structural Organisation in Animals', subject: Subject.zoology, classLevel: 11),
  SyllabusChapter(id: 'zoo-11-03', title: 'Biomolecules (Biology)', subject: Subject.zoology, classLevel: 11, isPrerequisite: true, unlocks: 'Molecular Basis, Enzymes & Biotechnology'),
  SyllabusChapter(id: 'zoo-11-04', title: 'Breathing and Exchange of Gases', subject: Subject.zoology, classLevel: 11),
  SyllabusChapter(id: 'zoo-11-05', title: 'Body Fluids and Circulation', subject: Subject.zoology, classLevel: 11),
  SyllabusChapter(id: 'zoo-11-06', title: 'Excretory Products and Their Elimination', subject: Subject.zoology, classLevel: 11),
  SyllabusChapter(id: 'zoo-11-07', title: 'Locomotion and Movement', subject: Subject.zoology, classLevel: 11),
  SyllabusChapter(id: 'zoo-11-08', title: 'Neural Control and Coordination', subject: Subject.zoology, classLevel: 11),
  SyllabusChapter(id: 'zoo-11-09', title: 'Chemical Coordination and Integration', subject: Subject.zoology, classLevel: 11, isPrerequisite: true, unlocks: 'Human Reproduction & Endocrine cycles'),
];

class Neet2028TrackerApp extends StatelessWidget {
  const Neet2028TrackerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'NEET 2028 Tracker',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: AppColors.background,
        colorScheme: const ColorScheme.dark(
          primary: AppColors.primary,
          secondary: AppColors.accent,
          surface: AppColors.surface,
          onPrimary: Color(0xFF03181C),
          onSecondary: Colors.white,
          onSurface: AppColors.textPrimary,
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: AppColors.background,
          surfaceTintColor: Colors.transparent,
          elevation: 0,
          titleTextStyle: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w700,
            color: AppColors.textPrimary,
            letterSpacing: -0.3,
          ),
        ),
        navigationBarTheme: NavigationBarThemeData(
          backgroundColor: AppColors.surface,
          indicatorColor: const Color(0x2400E5FF),
          labelTextStyle: WidgetStateProperty.resolveWith<TextStyle>((states) {
            final selected = states.contains(WidgetState.selected);
            return TextStyle(
              fontSize: 12,
              fontWeight: selected ? FontWeight.w600 : FontWeight.w500,
              color: selected ? AppColors.primary : AppColors.textMuted,
            );
          }),
          iconTheme: WidgetStateProperty.resolveWith<IconThemeData>((states) {
            final selected = states.contains(WidgetState.selected);
            return IconThemeData(
              color: selected ? AppColors.primary : AppColors.textMuted,
              size: 22,
            );
          }),
        ),
      ),
      home: const TrackerHomeScreen(),
    );
  }
}

class TrackerHomeScreen extends StatefulWidget {
  const TrackerHomeScreen({super.key});

  @override
  State<TrackerHomeScreen> createState() => _TrackerHomeScreenState();
}

class _TrackerHomeScreenState extends State<TrackerHomeScreen> {
  static const String _kCompletedKey = 'neet_2028_completed_chapters_v1';
  static const String _kMocksKey = 'neet_2028_mock_tests_v1';

  final DateTime _examDate = DateTime(2028, 5, 7, 14, 0, 0);

  int _tabIndex = 0;
  Subject? _selectedSubject;
  Set<String> _completedIds = <String>{};
  List<MockTestEntry> _mocks = <MockTestEntry>[];
  bool _loading = true;
  Timer? _countdownTimer;

  @override
  void initState() {
    super.initState();
    _loadState();
    _countdownTimer = Timer.periodic(const Duration(seconds: 30), (_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _countdownTimer?.cancel();
    super.dispose();
  }

  Future<void> _loadState() async {
    final prefs = await SharedPreferences.getInstance();
    final savedCompleted = prefs.getStringList(_kCompletedKey) ?? <String>[];
    final validIds = kNeetSyllabus.map((c) => c.id).toSet();
    final rawMocks = prefs.getString(_kMocksKey);
    final loadedMocks = <MockTestEntry>[];

    if (rawMocks != null && rawMocks.isNotEmpty) {
      try {
        final decoded = jsonDecode(rawMocks);
        if (decoded is List) {
          for (final item in decoded) {
            if (item is Map<String, dynamic>) {
              loadedMocks.add(MockTestEntry.fromJson(item));
            } else if (item is Map) {
              loadedMocks.add(MockTestEntry.fromJson(Map<String, dynamic>.from(item)));
            }
          }
        }
      } catch (_) {
        // Ignore malformed local payload and start fresh.
      }
    }

    loadedMocks.sort((a, b) => b.dateIso.compareTo(a.dateIso));

    if (!mounted) return;
    setState(() {
      _completedIds = savedCompleted.where(validIds.contains).toSet();
      _mocks = loadedMocks;
      _loading = false;
    });
  }

  Future<void> _persistState() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_kCompletedKey, _completedIds.toList()..sort());
    await prefs.setString(
      _kMocksKey,
      jsonEncode(_mocks.map((m) => m.toJson()).toList()),
    );
  }

  void _toggleChapter(String chapterId) {
    setState(() {
      if (_completedIds.contains(chapterId)) {
        _completedIds.remove(chapterId);
      } else {
        _completedIds.add(chapterId);
      }
    });
    _persistState();
  }

  void _addMock(MockTestEntry entry) {
    setState(() {
      _mocks = <MockTestEntry>[entry, ..._mocks]
        ..sort((a, b) => b.dateIso.compareTo(a.dateIso));
    });
    _persistState();
  }

  void _deleteMock(String id) {
    setState(() {
      _mocks.removeWhere((m) => m.id == id);
    });
    _persistState();
  }

  String _exportJson() {
    final payload = <String, dynamic>{
      'app': 'NEET 2028 Tracker',
      'version': 1,
      'exportedAt': DateTime.now().toIso8601String(),
      'completedChapterIds': _completedIds.toList()..sort(),
      'mockTests': _mocks.map((m) => m.toJson()).toList(),
    };
    return const JsonEncoder.withIndent('  ').convert(payload);
  }

  String? _importJson(String raw) {
    try {
      final decoded = jsonDecode(raw.trim());
      if (decoded is! Map) {
        return 'JSON root must be an object.';
      }
      final validIds = kNeetSyllabus.map((c) => c.id).toSet();
      final nextCompleted = <String>{};
      final rawCompleted = decoded['completedChapterIds'];
      if (rawCompleted is List) {
        for (final id in rawCompleted) {
          if (id is String && validIds.contains(id)) {
            nextCompleted.add(id);
          }
        }
      }

      final nextMocks = <MockTestEntry>[];
      final rawMocks = decoded['mockTests'];
      if (rawMocks is List) {
        for (final item in rawMocks) {
          if (item is Map) {
            nextMocks.add(MockTestEntry.fromJson(Map<String, dynamic>.from(item)));
          }
        }
      }
      nextMocks.sort((a, b) => b.dateIso.compareTo(a.dateIso));

      setState(() {
        _completedIds = nextCompleted;
        _mocks = nextMocks;
      });
      _persistState();
      return null;
    } catch (e) {
      return 'Invalid JSON format: $e';
    }
  }

  Future<void> _showBackupDialog() async {
    final exportText = _exportJson();
    final controller = TextEditingController();
    String? errorMsg;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          backgroundColor: AppColors.surface,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(20),
            side: const BorderSide(color: AppColors.border),
          ),
          title: const Text('Backup & Restore JSON'),
          content: SizedBox(
            width: 420,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: <Widget>[
                  const Text(
                    'Copy your full syllabus and mock test backup below, or paste a saved JSON snapshot to restore.',
                    style: TextStyle(fontSize: 13, color: AppColors.textMuted),
                  ),
                  const SizedBox(height: 12),
                  OutlinedButton.icon(
                    onPressed: () async {
                      await Clipboard.setData(ClipboardData(text: exportText));
                      if (ctx.mounted) {
                        ScaffoldMessenger.of(ctx).showSnackBar(
                          const SnackBar(content: Text('Backup JSON copied to clipboard')),
                        );
                      }
                    },
                    icon: const Icon(Icons.copy_rounded, size: 18),
                    label: const Text('Copy Current Backup JSON'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.primary,
                      side: const BorderSide(color: Color(0x5500E5FF)),
                      padding: const EdgeInsets.symmetric(vertical: 12),
                    ),
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: controller,
                    maxLines: 6,
                    style: const TextStyle(fontFamily: 'monospace', fontSize: 12),
                    decoration: InputDecoration(
                      labelText: 'Paste JSON to Restore',
                      alignLabelWithHint: true,
                      filled: true,
                      fillColor: AppColors.background,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                        borderSide: const BorderSide(color: AppColors.border),
                      ),
                    ),
                  ),
                  if (errorMsg != null) ...<Widget>[
                    const SizedBox(height: 8),
                    Text(
                      errorMsg!,
                      style: const TextStyle(fontSize: 12, color: AppColors.danger),
                    ),
                  ],
                ],
              ),
            ),
          ),
          actions: <Widget>[
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(),
              child: const Text('Close', style: TextStyle(color: AppColors.textMuted)),
            ),
            FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: const Color(0xFF03181C),
              ),
              onPressed: () {
                if (controller.text.trim().isEmpty) {
                  setDialogState(() => errorMsg = 'Paste backup JSON before restoring.');
                  return;
                }
                final err = _importJson(controller.text);
                if (err != null) {
                  setDialogState(() => errorMsg = err);
                } else {
                  Navigator.of(ctx).pop();
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Progress restored from JSON backup')),
                  );
                }
              },
              child: const Text('Restore'),
            ),
          ],
        ),
      ),
    );
    controller.dispose();
  }

  Future<void> _showLogMockSheet() async {
    final nameCtrl = TextEditingController();
    final phyCtrl = TextEditingController();
    final chemCtrl = TextEditingController();
    final bioCtrl = TextEditingController();
    final noteCtrl = TextEditingController();
    String? errorMsg;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) {
          final phy = int.tryParse(phyCtrl.text.trim()) ?? 0;
          final chem = int.tryParse(chemCtrl.text.trim()) ?? 0;
          final bio = int.tryParse(bioCtrl.text.trim()) ?? 0;
          final clampedTotal = phy.clamp(0, 180) + chem.clamp(0, 180) + bio.clamp(0, 360);

          return Padding(
            padding: EdgeInsets.only(
              left: 20,
              right: 20,
              top: 16,
              bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
            ),
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: <Widget>[
                  Center(
                    child: Container(
                      width: 40,
                      height: 4,
                      decoration: BoxDecoration(
                        color: const Color(0x33FFFFFF),
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: <Widget>[
                      const Text(
                        'Log Mock Test',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                      ),
                      Text(
                        '$clampedTotal / 720',
                        style: const TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                          color: AppColors.primary,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: nameCtrl,
                    decoration: _inputDecoration('Test Name (e.g., Allen Minor Test 04)'),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: <Widget>[
                      Expanded(
                        child: TextField(
                          controller: phyCtrl,
                          keyboardType: TextInputType.number,
                          inputFormatters: <TextInputFormatter>[FilteringTextInputFormatter.digitsOnly],
                          onChanged: (_) => setSheetState(() {}),
                          decoration: _inputDecoration('Physics (/180)'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextField(
                          controller: chemCtrl,
                          keyboardType: TextInputType.number,
                          inputFormatters: <TextInputFormatter>[FilteringTextInputFormatter.digitsOnly],
                          onChanged: (_) => setSheetState(() {}),
                          decoration: _inputDecoration('Chem (/180)'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextField(
                          controller: bioCtrl,
                          keyboardType: TextInputType.number,
                          inputFormatters: <TextInputFormatter>[FilteringTextInputFormatter.digitsOnly],
                          onChanged: (_) => setSheetState(() {}),
                          decoration: _inputDecoration('Bio (/360)'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: noteCtrl,
                    maxLines: 3,
                    decoration: _inputDecoration('Mistakes & Revision Note'),
                  ),
                  if (errorMsg != null) ...<Widget>[
                    const SizedBox(height: 8),
                    Text(
                      errorMsg!,
                      style: const TextStyle(color: AppColors.danger, fontSize: 12),
                    ),
                  ],
                  const SizedBox(height: 16),
                  FilledButton(
                    style: FilledButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      foregroundColor: const Color(0xFF03181C),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                    onPressed: () {
                      final name = nameCtrl.text.trim();
                      final pVal = int.tryParse(phyCtrl.text.trim());
                      final cVal = int.tryParse(chemCtrl.text.trim());
                      final bVal = int.tryParse(bioCtrl.text.trim());

                      if (name.isEmpty) {
                        setSheetState(() => errorMsg = 'Enter a test name.');
                        return;
                      }
                      if (pVal == null || pVal < 0 || pVal > 180) {
                        setSheetState(() => errorMsg = 'Physics score must be between 0 and 180.');
                        return;
                      }
                      if (cVal == null || cVal < 0 || cVal > 180) {
                        setSheetState(() => errorMsg = 'Chemistry score must be between 0 and 180.');
                        return;
                      }
                      if (bVal == null || bVal < 0 || bVal > 360) {
                        setSheetState(() => errorMsg = 'Biology score must be between 0 and 360.');
                        return;
                      }

                      _addMock(
                        MockTestEntry(
                          id: DateTime.now().microsecondsSinceEpoch.toString(),
                          name: name,
                          dateIso: DateTime.now().toIso8601String(),
                          physics: pVal,
                          chemistry: cVal,
                          biology: bVal,
                          note: noteCtrl.text.trim(),
                        ),
                      );
                      Navigator.of(ctx).pop();
                    },
                    child: const Text('Save Mock Log', style: TextStyle(fontWeight: FontWeight.w700)),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );

    nameCtrl.dispose();
    phyCtrl.dispose();
    chemCtrl.dispose();
    bioCtrl.dispose();
    noteCtrl.dispose();
  }

  InputDecoration _inputDecoration(String label) {
    return InputDecoration(
      labelText: label,
      filled: true,
      fillColor: AppColors.background,
      labelStyle: const TextStyle(fontSize: 13, color: AppColors.textMuted),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: AppColors.border),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: AppColors.border),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: AppColors.primary),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final c12 = kNeetSyllabus.where((c) => c.classLevel == 12).toList();
    final c11 = kNeetSyllabus.where((c) => c.classLevel == 11).toList();
    final prereqs = kNeetSyllabus.where((c) => c.classLevel == 11 && c.isPrerequisite).toList();

    final c12Done = c12.where((c) => _completedIds.contains(c.id)).length;
    final c11Done = c11.where((c) => _completedIds.contains(c.id)).length;
    final prereqDone = prereqs.where((c) => _completedIds.contains(c.id)).length;

    final c12Progress = c12.isEmpty ? 0.0 : c12Done / c12.length;
    final c11Progress = c11.isEmpty ? 0.0 : c11Done / c11.length;
    final weightedOverall = (c12Progress * 0.7) + (c11Progress * 0.3);

    final bestScore = _mocks.isEmpty ? null : _mocks.map((m) => m.total).reduce(math.max);
    final remaining = _examDate.difference(DateTime.now());
    final daysLeft = remaining.isNegative ? 0 : remaining.inDays;

    return Scaffold(
      appBar: AppBar(
        title: const Text('NEET 2028 Tracker'),
        actions: <Widget>[
          IconButton(
            tooltip: 'Export / Import JSON',
            onPressed: _showBackupDialog,
            icon: const Icon(Icons.import_export_rounded, color: AppColors.primary),
          ),
          const SizedBox(width: 6),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : AnimatedSwitcher(
              duration: const Duration(milliseconds: 220),
              child: switch (_tabIndex) {
                0 => _DashboardTab(
                    key: const ValueKey<String>('dashboard'),
                    daysLeft: daysLeft,
                    weightedOverall: weightedOverall,
                    c12Done: c12Done,
                    c12Total: c12.length,
                    c11Done: c11Done,
                    c11Total: c11.length,
                    pendingPrereqs: prereqs.length - prereqDone,
                    bestScore: bestScore,
                    onOpenRescue: () => setState(() => _tabIndex = 2),
                    onOpenMocks: () => setState(() => _tabIndex = 3),
                  ),
                1 => _SyllabusTab(
                    key: const ValueKey<String>('syllabus'),
                    selectedSubject: _selectedSubject,
                    completedIds: _completedIds,
                    onSelectSubject: (s) => setState(() => _selectedSubject = s),
                    onToggleChapter: _toggleChapter,
                  ),
                2 => _RescueTab(
                    key: const ValueKey<String>('rescue'),
                    prerequisites: prereqs,
                    completedIds: _completedIds,
                    onToggleChapter: _toggleChapter,
                  ),
                _ => _MocksTab(
                    key: const ValueKey<String>('mocks'),
                    mocks: _mocks,
                    onDeleteMock: _deleteMock,
                  ),
              },
            ),
      floatingActionButton: _tabIndex == 3
          ? FloatingActionButton.extended(
              onPressed: _showLogMockSheet,
              backgroundColor: AppColors.primary,
              foregroundColor: const Color(0xFF03181C),
              icon: const Icon(Icons.add_rounded),
              label: const Text('Log Mock', style: TextStyle(fontWeight: FontWeight.w700)),
            )
          : null,
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          border: Border(top: BorderSide(color: AppColors.border)),
        ),
        child: NavigationBar(
          selectedIndex: _tabIndex,
          onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
          destinations: const <NavigationDestination>[
            NavigationDestination(icon: Icon(Icons.dashboard_rounded), label: 'Dashboard'),
            NavigationDestination(icon: Icon(Icons.menu_book_rounded), label: 'Syllabus'),
            NavigationDestination(icon: Icon(Icons.healing_rounded), label: 'Rescue'),
            NavigationDestination(icon: Icon(Icons.analytics_rounded), label: 'Mocks'),
          ],
        ),
      ),
    );
  }
}

class _ObsidianCard extends StatelessWidget {
  const _ObsidianCard({required this.child, this.padding = const EdgeInsets.all(18)});

  final Widget child;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.border),
      ),
      child: child,
    );
  }
}

class _DashboardTab extends StatelessWidget {
  const _DashboardTab({
    super.key,
    required this.daysLeft,
    required this.weightedOverall,
    required this.c12Done,
    required this.c12Total,
    required this.c11Done,
    required this.c11Total,
    required this.pendingPrereqs,
    required this.bestScore,
    required this.onOpenRescue,
    required this.onOpenMocks,
  });

  final int daysLeft;
  final double weightedOverall;
  final int c12Done;
  final int c12Total;
  final int c11Done;
  final int c11Total;
  final int pendingPrereqs;
  final int? bestScore;
  final VoidCallback onOpenRescue;
  final VoidCallback onOpenMocks;

  @override
  Widget build(BuildContext context) {
    final c12Ratio = c12Total == 0 ? 0.0 : c12Done / c12Total;
    final c11Ratio = c11Total == 0 ? 0.0 : c11Done / c11Total;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: <Widget>[
        _ObsidianCard(
          padding: const EdgeInsets.all(20),
          child: Row(
            children: <Widget>[
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    const Text(
                      'Target · May 7, 2028',
                      style: TextStyle(fontSize: 13, color: AppColors.textMuted),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      '$daysLeft Days',
                      style: const TextStyle(
                        fontSize: 34,
                        fontWeight: FontWeight.w700,
                        letterSpacing: -0.8,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Remaining until NEET UG 2028',
                      style: TextStyle(fontSize: 13, color: AppColors.textMuted),
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Weighted 70% Class 12 / 30% Class 11',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.primary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 14),
              _WeightedRing(progress: weightedOverall),
            ],
          ),
        ),
        const SizedBox(height: 14),
        Row(
          children: <Widget>[
            Expanded(
              child: _ObsidianCard(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    const Text('Class 12 · 70%', style: TextStyle(fontSize: 12, color: AppColors.textMuted)),
                    const SizedBox(height: 6),
                    Text(
                      '${(c12Ratio * 100).round()}%',
                      style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: AppColors.primary),
                    ),
                    const SizedBox(height: 8),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(6),
                      child: LinearProgressIndicator(
                        value: c12Ratio,
                        minHeight: 7,
                        backgroundColor: const Color(0x14FFFFFF),
                        valueColor: const AlwaysStoppedAnimation<Color>(AppColors.primary),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text('$c12Done / $c12Total chapters', style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _ObsidianCard(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    const Text('Class 11 · 30%', style: TextStyle(fontSize: 12, color: AppColors.textMuted)),
                    const SizedBox(height: 6),
                    Text(
                      '${(c11Ratio * 100).round()}%',
                      style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: AppColors.accent),
                    ),
                    const SizedBox(height: 8),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(6),
                      child: LinearProgressIndicator(
                        value: c11Ratio,
                        minHeight: 7,
                        backgroundColor: const Color(0x14FFFFFF),
                        valueColor: const AlwaysStoppedAnimation<Color>(AppColors.accent),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text('$c11Done / $c11Total chapters', style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),
        Row(
          children: <Widget>[
            Expanded(
              child: InkWell(
                onTap: onOpenRescue,
                borderRadius: BorderRadius.circular(18),
                child: _ObsidianCard(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      const Text('Rescue Pending', style: TextStyle(fontSize: 12, color: AppColors.textMuted)),
                      const SizedBox(height: 6),
                      Text(
                        '$pendingPrereqs',
                        style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: AppColors.accent),
                      ),
                      const SizedBox(height: 2),
                      const Text('Class 11 prerequisites', style: TextStyle(fontSize: 12, color: AppColors.textMuted)),
                    ],
                  ),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: InkWell(
                onTap: onOpenMocks,
                borderRadius: BorderRadius.circular(18),
                child: _ObsidianCard(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      const Text('Best Mock Score', style: TextStyle(fontSize: 12, color: AppColors.textMuted)),
                      const SizedBox(height: 6),
                      Text(
                        bestScore == null ? '--' : '$bestScore',
                        style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: AppColors.primary),
                      ),
                      const SizedBox(height: 2),
                      const Text('Out of 720 marks', style: TextStyle(fontSize: 12, color: AppColors.textMuted)),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),
        const _ObsidianCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Text(
                '70:30 Daily Study Roadmap',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
              SizedBox(height: 4),
              Text(
                'Protect ongoing Class 12 chapters while systematically clearing Class 11 foundations.',
                style: TextStyle(fontSize: 13, color: AppColors.textMuted),
              ),
              SizedBox(height: 14),
              _RoadmapRow(share: '45%', title: 'Class 12 Lectures & NCERT', time: '3.5 hrs', color: AppColors.primary),
              SizedBox(height: 10),
              _RoadmapRow(share: '25%', title: 'Class 12 PYQs & Practice', time: '2.0 hrs', color: AppColors.primary),
              SizedBox(height: 10),
              _RoadmapRow(share: '20%', title: 'Class 11 Prerequisite Rescue', time: '1.5 hrs', color: AppColors.accent),
              SizedBox(height: 10),
              _RoadmapRow(share: '10%', title: 'Mistake Log & Flash Recall', time: '45 min', color: AppColors.accent),
            ],
          ),
        ),
      ],
    );
  }
}

class _RoadmapRow extends StatelessWidget {
  const _RoadmapRow({
    required this.share,
    required this.title,
    required this.time,
    required this.color,
  });

  final String share;
  final String title;
  final String time;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: <Widget>[
        SizedBox(
          width: 44,
          child: Text(
            share,
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: color),
          ),
        ),
        Expanded(
          child: Text(
            title,
            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: AppColors.textPrimary),
          ),
        ),
        Text(time, style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
      ],
    );
  }
}

class _WeightedRing extends StatelessWidget {
  const _WeightedRing({required this.progress});

  final double progress;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 104,
      height: 104,
      child: TweenAnimationBuilder<double>(
        tween: Tween<double>(begin: 0, end: progress.clamp(0.0, 1.0)),
        duration: const Duration(milliseconds: 550),
        curve: Curves.easeOutCubic,
        builder: (_, value, __) => CustomPaint(
          painter: _RingPainter(value),
          child: Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                Text(
                  '${(value * 100).round()}%',
                  style: const TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                const Text(
                  'Overall',
                  style: TextStyle(fontSize: 11, color: AppColors.textMuted),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.progress);
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = (size.width / 2) - 8;
    const stroke = 9.0;

    final trackPaint = Paint()
      ..color = const Color(0x14FFFFFF)
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke;
    canvas.drawCircle(center, radius, trackPaint);

    final sweepPaint = Paint()
      ..shader = const SweepGradient(
        startAngle: -math.pi / 2,
        endAngle: math.pi * 1.5,
        colors: <Color>[AppColors.primary, AppColors.accent, AppColors.primary],
      ).createShader(Rect.fromCircle(center: center, radius: radius))
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke
      ..strokeCap = StrokeCap.round;

    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2,
      math.pi * 2 * progress,
      false,
      sweepPaint,
    );
  }

  @override
  bool shouldRepaint(covariant _RingPainter oldDelegate) => oldDelegate.progress != progress;
}

class _SyllabusTab extends StatelessWidget {
  const _SyllabusTab({
    super.key,
    required this.selectedSubject,
    required this.completedIds,
    required this.onSelectSubject,
    required this.onToggleChapter,
  });

  final Subject? selectedSubject;
  final Set<String> completedIds;
  final ValueChanged<Subject?> onSelectSubject;
  final ValueChanged<String> onToggleChapter;

  @override
  Widget build(BuildContext context) {
    final filtered = selectedSubject == null
        ? kNeetSyllabus
        : kNeetSyllabus.where((c) => c.subject == selectedSubject).toList();
    final doneCount = filtered.where((c) => completedIds.contains(c.id)).length;

    return Column(
      children: <Widget>[
        SizedBox(
          height: 52,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            children: <Widget>[
              _buildChip('All', selectedSubject == null, () => onSelectSubject(null)),
              ...Subject.values.map(
                (s) => _buildChip(s.label, selectedSubject == s, () => onSelectSubject(s)),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: <Widget>[
              Text(
                selectedSubject?.label ?? 'All Subjects',
                style: const TextStyle(fontSize: 13, color: AppColors.textMuted),
              ),
              Text(
                '$doneCount / ${filtered.length} done',
                style: const TextStyle(fontSize: 13, color: AppColors.primary, fontWeight: FontWeight.w600),
              ),
            ],
          ),
        ),
        Expanded(
          child: ListView.separated(
            padding: const EdgeInsets.fromLTRB(16, 6, 16, 28),
            itemCount: filtered.length,
            separatorBuilder: (_, __) => const SizedBox(height: 10),
            itemBuilder: (_, index) {
              final chapter = filtered[index];
              final checked = completedIds.contains(chapter.id);
              return _ChapterTile(
                chapter: chapter,
                checked: checked,
                onTap: () => onToggleChapter(chapter.id),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildChip(String label, bool selected, VoidCallback onTap) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: FilterChip(
        label: Text(label),
        selected: selected,
        onSelected: (_) => onTap(),
        showCheckmark: false,
        backgroundColor: AppColors.surface,
        selectedColor: const Color(0x2800E5FF),
        side: BorderSide(color: selected ? AppColors.primary : AppColors.border),
        labelStyle: TextStyle(
          fontSize: 13,
          fontWeight: selected ? FontWeight.w600 : FontWeight.w500,
          color: selected ? AppColors.primary : AppColors.textMuted,
        ),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }
}

class _RescueTab extends StatelessWidget {
  const _RescueTab({
    super.key,
    required this.prerequisites,
    required this.completedIds,
    required this.onToggleChapter,
  });

  final List<SyllabusChapter> prerequisites;
  final Set<String> completedIds;
  final ValueChanged<String> onToggleChapter;

  @override
  Widget build(BuildContext context) {
    final done = prerequisites.where((c) => completedIds.contains(c.id)).length;
    final ratio = prerequisites.isEmpty ? 0.0 : done / prerequisites.length;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: <Widget>[
        _ObsidianCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: <Widget>[
                  const Text(
                    'Prerequisite Rescue Queue',
                    style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                  ),
                  Text(
                    '$done / ${prerequisites.length}',
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: AppColors.accent,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 6),
              const Text(
                'Clear these Class 11 foundations first so Class 12 chapters click without friction.',
                style: TextStyle(fontSize: 13, color: AppColors.textMuted),
              ),
              const SizedBox(height: 12),
              ClipRRect(
                borderRadius: BorderRadius.circular(6),
                child: LinearProgressIndicator(
                  value: ratio,
                  minHeight: 8,
                  backgroundColor: const Color(0x14FFFFFF),
                  valueColor: const AlwaysStoppedAnimation<Color>(AppColors.accent),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        ...prerequisites.map(
          (chapter) => Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: _ChapterTile(
              chapter: chapter,
              checked: completedIds.contains(chapter.id),
              showUnlocks: true,
              onTap: () => onToggleChapter(chapter.id),
            ),
          ),
        ),
      ],
    );
  }
}

class _ChapterTile extends StatelessWidget {
  const _ChapterTile({
    required this.chapter,
    required this.checked,
    required this.onTap,
    this.showUnlocks = false,
  });

  final SyllabusChapter chapter;
  final bool checked;
  final VoidCallback onTap;
  final bool showUnlocks;

  @override
  Widget build(BuildContext context) {
    final classColor = chapter.classLevel == 12 ? AppColors.primary : AppColors.accent;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: _ObsidianCard(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
        child: Row(
          children: <Widget>[
            Checkbox(
              value: checked,
              onChanged: (_) => onTap(),
              activeColor: classColor,
              checkColor: const Color(0xFF03181C),
              side: const BorderSide(color: Color(0x55FFFFFF), width: 1.5),
            ),
            const SizedBox(width: 4),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    chapter.title,
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      decoration: checked ? TextDecoration.lineThrough : null,
                      color: checked ? AppColors.textMuted : AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${chapter.subject.label} · Class ${chapter.classLevel}${chapter.isPrerequisite ? ' · Prerequisite' : ''}',
                    style: TextStyle(
                      fontSize: 12,
                      color: chapter.isPrerequisite ? AppColors.accent : AppColors.textMuted,
                    ),
                  ),
                  if (showUnlocks && chapter.unlocks != null) ...<Widget>[
                    const SizedBox(height: 3),
                    Text(
                      'Unlocks: ${chapter.unlocks}',
                      style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MocksTab extends StatelessWidget {
  const _MocksTab({
    super.key,
    required this.mocks,
    required this.onDeleteMock,
  });

  final List<MockTestEntry> mocks;
  final ValueChanged<String> onDeleteMock;

  @override
  Widget build(BuildContext context) {
    if (mocks.isEmpty) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              Icon(Icons.assignment_outlined, size: 42, color: AppColors.textMuted),
              SizedBox(height: 12),
              Text(
                'No mock tests logged yet',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
              ),
              SizedBox(height: 6),
              Text(
                'Tap Log Mock below to record your 720-scale score and mistake notes.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 13, color: AppColors.textMuted),
              ),
            ],
          ),
        ),
      );
    }

    return ListView.separated(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 92),
      itemCount: mocks.length,
      separatorBuilder: (_, __) => const SizedBox(height: 12),
      itemBuilder: (_, idx) {
        final mock = mocks[idx];
        final dateLabel = mock.dateIso.length >= 10 ? mock.dateIso.substring(0, 10) : mock.dateIso;

        return _ObsidianCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Text(mock.name, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                        const SizedBox(height: 2),
                        Text(dateLabel, style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
                      ],
                    ),
                  ),
                  Text(
                    '${mock.total} / 720',
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.primary),
                  ),
                  IconButton(
                    tooltip: 'Delete mock',
                    onPressed: () => onDeleteMock(mock.id),
                    icon: const Icon(Icons.delete_outline_rounded, size: 20, color: AppColors.danger),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Text(
                'Physics ${mock.physics}/180 · Chemistry ${mock.chemistry}/180 · Biology ${mock.biology}/360',
                style: const TextStyle(fontSize: 13, color: AppColors.textMuted),
              ),
              if (mock.note.isNotEmpty) ...<Widget>[
                const SizedBox(height: 10),
                const Divider(color: AppColors.border, height: 1),
                const SizedBox(height: 10),
                Text(
                  mock.note,
                  style: const TextStyle(fontSize: 13, color: AppColors.textPrimary),
                ),
              ],
            ],
          ),
        );
      },
    );
  }
}
