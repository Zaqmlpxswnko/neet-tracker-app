export type Subject =
  | 'Physics'
  | 'Physical Chem'
  | 'Organic Chem'
  | 'Inorganic Chem'
  | 'Botany'
  | 'Zoology';

export type ClassLevel = 11 | 12;

export type TabId = 'dashboard' | 'syllabus' | 'rescue' | 'mocks';

export interface Chapter {
  id: string;
  title: string;
  subject: Subject;
  classLevel: ClassLevel;
  isPrerequisite?: boolean;
  unlocks?: string;
}

export interface MockTest {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  physics: number; // /180
  chemistry: number; // /180
  biology: number; // /360
  total: number; // /720
  note: string;
  createdAt: string;
}

export interface BackupPayload {
  app: 'NEET 2028 Tracker';
  version: number;
  exportedAt: string;
  completedChapterIds: string[];
  mockTests: MockTest[];
}

export const EXAM_DATE = new Date(2028, 4, 7, 14, 0, 0); // May 7, 2028 2:00 PM IST

export const SUBJECTS: readonly Subject[] = [
  'Physics',
  'Physical Chem',
  'Organic Chem',
  'Inorganic Chem',
  'Botany',
  'Zoology',
] as const;

export const INITIAL_CHAPTERS: Chapter[] = [
  // PHYSICS — CLASS 12 (14 chapters)
  { id: 'phy-12-01', title: 'Electric Charges and Fields', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-02', title: 'Electrostatic Potential and Capacitance', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-03', title: 'Current Electricity', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-04', title: 'Moving Charges and Magnetism', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-05', title: 'Magnetism and Matter', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-06', title: 'Electromagnetic Induction', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-07', title: 'Alternating Current', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-08', title: 'Electromagnetic Waves', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-09', title: 'Ray Optics and Optical Instruments', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-10', title: 'Wave Optics', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-11', title: 'Dual Nature of Radiation and Matter', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-12', title: 'Atoms', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-13', title: 'Nuclei', subject: 'Physics', classLevel: 12 },
  { id: 'phy-12-14', title: 'Semiconductor Electronics', subject: 'Physics', classLevel: 12 },

  // PHYSICS — CLASS 11 (14 chapters)
  { id: 'phy-11-01', title: 'Units, Dimensions and Error Analysis', subject: 'Physics', classLevel: 11, isPrerequisite: true, unlocks: 'All numerical derivations & formula checks' },
  { id: 'phy-11-02', title: 'Basic Maths, Vectors & Motion in a Straight Line', subject: 'Physics', classLevel: 11, isPrerequisite: true, unlocks: 'Electrostatics, Magnetism & Optics geometry' },
  { id: 'phy-11-03', title: 'Motion in a Plane', subject: 'Physics', classLevel: 11, isPrerequisite: true, unlocks: 'Charge trajectory in E & B fields' },
  { id: 'phy-11-04', title: 'Laws of Motion', subject: 'Physics', classLevel: 11, isPrerequisite: true, unlocks: 'Force balance in Electrostatics & EMI' },
  { id: 'phy-11-05', title: 'Work, Energy and Power', subject: 'Physics', classLevel: 11, isPrerequisite: true, unlocks: 'Electric Potential, Dual Nature & Atoms' },
  { id: 'phy-11-06', title: 'System of Particles and Rotational Motion', subject: 'Physics', classLevel: 11 },
  { id: 'phy-11-07', title: 'Gravitation', subject: 'Physics', classLevel: 11, isPrerequisite: true, unlocks: 'Direct analog for Electrostatics formulas' },
  { id: 'phy-11-08', title: 'Mechanical Properties of Solids', subject: 'Physics', classLevel: 11 },
  { id: 'phy-11-09', title: 'Mechanical Properties of Fluids', subject: 'Physics', classLevel: 11 },
  { id: 'phy-11-10', title: 'Thermal Properties of Matter', subject: 'Physics', classLevel: 11 },
  { id: 'phy-11-11', title: 'Thermodynamics (Physics)', subject: 'Physics', classLevel: 11 },
  { id: 'phy-11-12', title: 'Kinetic Theory of Gases', subject: 'Physics', classLevel: 11 },
  { id: 'phy-11-13', title: 'Oscillations (SHM)', subject: 'Physics', classLevel: 11, isPrerequisite: true, unlocks: 'Alternating Current & LC oscillations' },
  { id: 'phy-11-14', title: 'Waves', subject: 'Physics', classLevel: 11, isPrerequisite: true, unlocks: 'Wave Optics (Interference & Diffraction)' },

  // PHYSICAL CHEMISTRY — CLASS 12 (3 chapters)
  { id: 'pchem-12-01', title: 'Solutions', subject: 'Physical Chem', classLevel: 12 },
  { id: 'pchem-12-02', title: 'Electrochemistry', subject: 'Physical Chem', classLevel: 12 },
  { id: 'pchem-12-03', title: 'Chemical Kinetics', subject: 'Physical Chem', classLevel: 12 },

  // PHYSICAL CHEMISTRY — CLASS 11 (5 chapters)
  { id: 'pchem-11-01', title: 'Some Basic Concepts of Chemistry (Mole Concept)', subject: 'Physical Chem', classLevel: 11, isPrerequisite: true, unlocks: 'Solutions, Electrochemistry & Stoichiometry' },
  { id: 'pchem-11-02', title: 'Structure of Atom', subject: 'Physical Chem', classLevel: 11, isPrerequisite: true, unlocks: 'Dual Nature, Atoms & Coordination bonding' },
  { id: 'pchem-11-03', title: 'Chemical Thermodynamics', subject: 'Physical Chem', classLevel: 11, isPrerequisite: true, unlocks: 'Nernst equation & Gibbs free energy in Electrochemistry' },
  { id: 'pchem-11-04', title: 'Equilibrium (Chemical & Ionic)', subject: 'Physical Chem', classLevel: 11, isPrerequisite: true, unlocks: 'Electrochemistry & Chemical Kinetics rates' },
  { id: 'pchem-11-05', title: 'Redox Reactions', subject: 'Physical Chem', classLevel: 11, isPrerequisite: true, unlocks: 'Electrochemical cells & d/f-Block reactions' },

  // ORGANIC CHEMISTRY — CLASS 12 (5 chapters)
  { id: 'ochem-12-01', title: 'Haloalkanes and Haloarenes', subject: 'Organic Chem', classLevel: 12 },
  { id: 'ochem-12-02', title: 'Alcohols, Phenols and Ethers', subject: 'Organic Chem', classLevel: 12 },
  { id: 'ochem-12-03', title: 'Aldehydes, Ketones and Carboxylic Acids', subject: 'Organic Chem', classLevel: 12 },
  { id: 'ochem-12-04', title: 'Amines', subject: 'Organic Chem', classLevel: 12 },
  { id: 'ochem-12-05', title: 'Biomolecules (Chemistry)', subject: 'Organic Chem', classLevel: 12 },

  // ORGANIC CHEMISTRY — CLASS 11 (2 chapters)
  { id: 'ochem-11-01', title: 'Organic Chemistry: Basic Principles & GOC', subject: 'Organic Chem', classLevel: 11, isPrerequisite: true, unlocks: 'Every Class 12 reaction mechanism & acidity order' },
  { id: 'ochem-11-02', title: 'Hydrocarbons', subject: 'Organic Chem', classLevel: 11, isPrerequisite: true, unlocks: 'Haloalkanes, Alcohols & Carbonyl conversions' },

  // INORGANIC CHEMISTRY — CLASS 12 (3 chapters)
  { id: 'ichem-12-01', title: 'The p-Block Elements (Groups 15–18)', subject: 'Inorganic Chem', classLevel: 12 },
  { id: 'ichem-12-02', title: 'The d- and f-Block Elements', subject: 'Inorganic Chem', classLevel: 12 },
  { id: 'ichem-12-03', title: 'Coordination Compounds', subject: 'Inorganic Chem', classLevel: 12 },

  // INORGANIC CHEMISTRY — CLASS 11 (3 chapters)
  { id: 'ichem-11-01', title: 'Classification of Elements and Periodicity', subject: 'Inorganic Chem', classLevel: 11, isPrerequisite: true, unlocks: 'p-Block, d/f-Block trends & oxidation states' },
  { id: 'ichem-11-02', title: 'Chemical Bonding and Molecular Structure', subject: 'Inorganic Chem', classLevel: 11, isPrerequisite: true, unlocks: 'Coordination Compounds, Hybridization & GOC' },
  { id: 'ichem-11-03', title: 'The p-Block Elements (Groups 13–14)', subject: 'Inorganic Chem', classLevel: 11 },

  // BOTANY — CLASS 12 (7 chapters)
  { id: 'bot-12-01', title: 'Sexual Reproduction in Flowering Plants', subject: 'Botany', classLevel: 12 },
  { id: 'bot-12-02', title: 'Principles of Inheritance and Variation', subject: 'Botany', classLevel: 12 },
  { id: 'bot-12-03', title: 'Molecular Basis of Inheritance', subject: 'Botany', classLevel: 12 },
  { id: 'bot-12-04', title: 'Microbes in Human Welfare', subject: 'Botany', classLevel: 12 },
  { id: 'bot-12-05', title: 'Organisms and Populations', subject: 'Botany', classLevel: 12 },
  { id: 'bot-12-06', title: 'Ecosystem', subject: 'Botany', classLevel: 12 },
  { id: 'bot-12-07', title: 'Biodiversity and Conservation', subject: 'Botany', classLevel: 12 },

  // BOTANY — CLASS 11 (10 chapters)
  { id: 'bot-11-01', title: 'The Living World', subject: 'Botany', classLevel: 11 },
  { id: 'bot-11-02', title: 'Biological Classification', subject: 'Botany', classLevel: 11 },
  { id: 'bot-11-03', title: 'Plant Kingdom', subject: 'Botany', classLevel: 11 },
  { id: 'bot-11-04', title: 'Morphology of Flowering Plants', subject: 'Botany', classLevel: 11 },
  { id: 'bot-11-05', title: 'Anatomy of Flowering Plants', subject: 'Botany', classLevel: 11 },
  { id: 'bot-11-06', title: 'Cell: The Unit of Life', subject: 'Botany', classLevel: 11, isPrerequisite: true, unlocks: 'Molecular Basis of Inheritance & Biotech' },
  { id: 'bot-11-07', title: 'Cell Cycle and Cell Division', subject: 'Botany', classLevel: 11, isPrerequisite: true, unlocks: 'Meiosis, Gametogenesis & Genetics' },
  { id: 'bot-11-08', title: 'Photosynthesis in Higher Plants', subject: 'Botany', classLevel: 11 },
  { id: 'bot-11-09', title: 'Respiration in Plants', subject: 'Botany', classLevel: 11 },
  { id: 'bot-11-10', title: 'Plant Growth and Development', subject: 'Botany', classLevel: 11 },

  // ZOOLOGY — CLASS 12 (6 chapters)
  { id: 'zoo-12-01', title: 'Human Reproduction', subject: 'Zoology', classLevel: 12 },
  { id: 'zoo-12-02', title: 'Reproductive Health', subject: 'Zoology', classLevel: 12 },
  { id: 'zoo-12-03', title: 'Evolution', subject: 'Zoology', classLevel: 12 },
  { id: 'zoo-12-04', title: 'Human Health and Disease', subject: 'Zoology', classLevel: 12 },
  { id: 'zoo-12-05', title: 'Biotechnology: Principles and Processes', subject: 'Zoology', classLevel: 12 },
  { id: 'zoo-12-06', title: 'Biotechnology and Its Applications', subject: 'Zoology', classLevel: 12 },

  // ZOOLOGY — CLASS 11 (10 chapters)
  { id: 'zoo-11-01', title: 'Animal Kingdom', subject: 'Zoology', classLevel: 11 },
  { id: 'zoo-11-02', title: 'Structural Organisation in Animals', subject: 'Zoology', classLevel: 11 },
  { id: 'zoo-11-03', title: 'Biomolecules (Biology)', subject: 'Zoology', classLevel: 11, isPrerequisite: true, unlocks: 'Molecular Basis, Enzymes & Biotechnology' },
  { id: 'zoo-11-04', title: 'Breathing and Exchange of Gases', subject: 'Zoology', classLevel: 11 },
  { id: 'zoo-11-05', title: 'Body Fluids and Circulation', subject: 'Zoology', classLevel: 11 },
  { id: 'zoo-11-06', title: 'Excretory Products and Their Elimination', subject: 'Zoology', classLevel: 11 },
  { id: 'zoo-11-07', title: 'Locomotion and Movement', subject: 'Zoology', classLevel: 11 },
  { id: 'zoo-11-08', title: 'Neural Control and Coordination', subject: 'Zoology', classLevel: 11 },
  { id: 'zoo-11-09', title: 'Chemical Coordination and Integration', subject: 'Zoology', classLevel: 11, isPrerequisite: true, unlocks: 'Human Reproduction & Endocrine cycles' },
];

export interface RoadmapBlock {
  share: string;
  label: string;
  duration: string;
  focus: string;
  accent: 'cyan' | 'violet';
}

export const DAILY_ROADMAP: RoadmapBlock[] = [
  {
    share: '45%',
    label: 'Class 12 Lectures & Theory',
    duration: '3.5 hrs',
    focus: 'Stay synced with ongoing coaching / school chapters and NCERT lines',
    accent: 'cyan',
  },
  {
    share: '25%',
    label: 'Class 12 PYQs & Practice',
    duration: '2.0 hrs',
    focus: 'Solve 45–60 timed MCQs on today’s Class 12 topic before sleeping',
    accent: 'cyan',
  },
  {
    share: '20%',
    label: 'Class 11 Prerequisite Rescue',
    duration: '1.5 hrs',
    focus: 'Clear one queued foundation chapter with short notes + key formulas',
    accent: 'violet',
  },
  {
    share: '10%',
    label: 'Backlog Flash Review',
    duration: '45 min',
    focus: 'Revisit Mock Mistake Log and active-recall NCERT diagrams / exceptions',
    accent: 'violet',
  },
];

export const STORAGE_KEY = 'neet_2028_tracker_v1';

export function computeStats(completedIds: Set<string>, mockTests: MockTest[]) {
  const c12 = INITIAL_CHAPTERS.filter((c) => c.classLevel === 12);
  const c11 = INITIAL_CHAPTERS.filter((c) => c.classLevel === 11);
  const prereqs = INITIAL_CHAPTERS.filter((c) => c.classLevel === 11 && c.isPrerequisite);

  const c12Done = c12.filter((c) => completedIds.has(c.id)).length;
  const c11Done = c11.filter((c) => completedIds.has(c.id)).length;
  const prereqDone = prereqs.filter((c) => completedIds.has(c.id)).length;

  const c12Ratio = c12.length === 0 ? 0 : c12Done / c12.length;
  const c11Ratio = c11.length === 0 ? 0 : c11Done / c11.length;

  // Weighted 70% Class 12 / 30% Class 11
  const weightedRatio = c12Ratio * 0.7 + c11Ratio * 0.3;

  const bestScore =
    mockTests.length > 0 ? Math.max(...mockTests.map((m) => m.total)) : null;
  const avgScore =
    mockTests.length > 0
      ? Math.round(mockTests.reduce((acc, m) => acc + m.total, 0) / mockTests.length)
      : null;

  return {
    c12Done,
    c12Total: c12.length,
    c12Ratio,
    c11Done,
    c11Total: c11.length,
    c11Ratio,
    prereqDone,
    prereqTotal: prereqs.length,
    prereqPending: prereqs.length - prereqDone,
    totalDone: c12Done + c11Done,
    totalChapters: INITIAL_CHAPTERS.length,
    weightedRatio,
    bestScore,
    avgScore,
  };
}
