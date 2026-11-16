// JEE Prep Calendar Data (Nov 15 - Jan 20)
// Complete day-by-day roadmap with 4 phases, 3 golden rules, and full mock schedules.

const JEE_DATA = {
  examDate: '2027-01-20',
  title: 'JEE Main Master Prep Calendar',
  duration: 'Nov 15 – Jan 20',
  rules: [
    {
      id: 'video',
      title: 'Watch ONE-SHOT video',
      spec: '1.5x speed — max 2.5 hours',
      tag: 'Max 2.5h'
    },
    {
      id: 'notes',
      title: 'Read NCERT / Short Notes',
      spec: '45 mins focused theory',
      tag: '45 mins'
    },
    {
      id: 'pyqs',
      title: 'Solve 30 to 40 recent PYQs (2022–2026)',
      spec: 'Stop reading theory when you start PYQs; learn the rest through solutions',
      tag: '30-40 Qs'
    }
  ],
  phases: [
    {
      id: 'phase1',
      number: 1,
      title: 'High-Yield Rebuild',
      dateRange: 'Nov 15 – Nov 30',
      goal: 'Secure 60–70 marks fast. Focus on topics with zero prerequisite 11th dependencies.',
      startDate: '2026-11-15',
      endDate: '2026-11-30',
      blocks: [
        {
          id: 'p1_b1',
          dateRange: 'Nov 15 – Nov 17',
          startDate: '2026-11-15',
          endDate: '2026-11-17',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Modern Physics I',
              notes: 'Dual Nature, Atoms',
              roi: 'Guaranteed high weightage'
            },
            maths: {
              chapter: 'Matrices & Determinants',
              notes: 'Guaranteed 2 Qs',
              roi: 'High ROI (2 Qs)'
            },
            chemistry: {
              chapter: 'Periodic Table & Chemical Bonding',
              notes: 'Foundation for all inorganic',
              roi: 'Foundation Master'
            }
          }
        },
        {
          id: 'p1_b2',
          dateRange: 'Nov 18 – Nov 20',
          startDate: '2026-11-18',
          endDate: '2026-11-20',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Modern Physics II',
              notes: 'Nuclei, Semiconductors - read NCERT semiconductor thoroughly',
              roi: 'High ROI & NCERT heavy'
            },
            maths: {
              chapter: 'Vector Algebra',
              notes: 'Pairs with 3D Geometry for 3-4 Qs',
              roi: 'High scoring'
            },
            chemistry: {
              chapter: 'Coordination Compounds',
              notes: 'High ROI, 2 Qs',
              roi: 'Guaranteed 2 Qs'
            }
          }
        },
        {
          id: 'p1_b3',
          dateRange: 'Nov 21 – Nov 24',
          startDate: '2026-11-21',
          endDate: '2026-11-24',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Current Electricity',
              notes: 'Formulas, Circuits, Instruments',
              roi: 'Formulas & Circuits'
            },
            maths: {
              chapter: '3D Geometry',
              notes: 'Pair with Vectors = 3 to 4 Qs total',
              roi: '3 to 4 Qs pair'
            },
            chemistry: {
              chapter: 'Solutions + Chemical Kinetics',
              notes: 'Physical Chem formula-based',
              roi: 'Formula-based'
            }
          }
        },
        {
          id: 'p1_b4',
          dateRange: 'Nov 25 – Nov 27',
          startDate: '2026-11-25',
          endDate: '2026-11-27',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Electrostatics & Capacitance',
              notes: 'Gauss Law, potential, dielectric capacitors',
              roi: 'High weightage'
            },
            maths: {
              chapter: 'Sequence & Series',
              notes: 'AP, GP, Telescoping sums',
              roi: 'Telescoping & AGP'
            },
            chemistry: {
              chapter: 'd & f-Block Elements + Salt Analysis basics',
              notes: 'Electronic configurations, oxidation states, qualitative tests',
              roi: 'Direct NCERT trends'
            }
          }
        },
        {
          id: 'p1_b5',
          dateRange: 'Nov 28 – Nov 30',
          startDate: '2026-11-28',
          endDate: '2026-11-30',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Magnetism & Matter + Moving Charges',
              notes: 'Biot-Savart, Ampere, Magnetic dipole & properties',
              roi: 'Direct formula Qs'
            },
            maths: {
              chapter: 'Quadratic Equations + Statistics',
              notes: 'Statistics = 1 guaranteed free question',
              roi: '1 guaranteed free question'
            },
            chemistry: {
              chapter: 'Structure of Atom + Mole Concept',
              notes: 'Photoelectric effect, Bohr, de Broglie, stoichiometry',
              roi: 'High scoring fundamentals'
            }
          }
        },
        {
          id: 'p1_mock1',
          dateRange: 'Nov 30 Evening',
          startDate: '2026-11-30',
          endDate: '2026-11-30',
          type: 'mock',
          mockNumber: 1,
          title: 'FULL MOCK TEST 1',
          taskText: 'Solve a 2024 Jan shift paper (3 hours). Write errors in your Error Book.',
          checklist: [
            { id: 'take_mock', label: 'Take full 3-hour 2024 Jan shift paper in single sitting' },
            { id: 'analyze_errors', label: 'Detailed 2-hour error analysis' },
            { id: 'log_error_book', label: 'Log mistakes & blunder counts in Error Book' }
          ]
        }
      ]
    },
    {
      id: 'phase2',
      number: 2,
      title: 'Core Weightage Push',
      dateRange: 'Dec 01 – Dec 20',
      goal: 'Add 70–80 marks. Tackle 12th Organic & Core Calculus/Mechanics basics.',
      startDate: '2026-12-01',
      endDate: '2026-12-21',
      blocks: [
        {
          id: 'p2_b1',
          dateRange: 'Dec 01 – Dec 04',
          startDate: '2026-12-01',
          endDate: '2026-12-04',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Ray Optics & Optical Instruments',
              notes: 'Lenses, mirrors, prism, compound microscope & telescope',
              roi: '2-3 Qs guaranteed'
            },
            maths: {
              chapter: 'Limits, Continuity & Differentiability (LCD)',
              notes: 'Standard limits, 0/0 forms, continuity & differentiability rules',
              roi: 'Calculus gateway'
            },
            chemistry: {
              chapter: 'GOC (General Organic Chem) & Isomerism',
              notes: 'Crucial for all 12th organic (Inductive, Resonance, Hyperconjugation)',
              roi: 'Crucial Organic Backbone'
            }
          }
        },
        {
          id: 'p2_b2',
          dateRange: 'Dec 05 – Dec 08',
          startDate: '2026-12-05',
          endDate: '2026-12-08',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Wave Optics + EMI (Electromagnetic Induction)',
              notes: 'YDSE fringe width, Brewster law, Faraday & Lenz law',
              roi: 'Standard high-yield'
            },
            maths: {
              chapter: 'Application of Derivatives (AOD)',
              notes: 'Monotonicity, Maxima/Minima, Tangent/Normals',
              roi: 'High weightage'
            },
            chemistry: {
              chapter: 'Haloalkanes, Haloarenes & Alcohol, Phenol, Ethers',
              notes: 'SN1/SN2 mechanisms, Lucas test, Reimer-Tiemann, Williamson synthesis',
              roi: 'Core Organic block'
            }
          }
        },
        {
          id: 'p2_b3',
          dateRange: 'Dec 09 – Dec 12',
          startDate: '2026-12-09',
          endDate: '2026-12-12',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Alternating Current (AC) + EM Waves',
              notes: 'LCR resonance, power factor, EM Waves = 1 easy question',
              roi: 'EM Waves = 1 easy question'
            },
            maths: {
              chapter: 'Indefinite & Definite Integration',
              notes: 'Focus on standard properties of Definite (King rule, Queen rule)',
              roi: 'Definite integral properties'
            },
            chemistry: {
              chapter: 'Aldehydes, Ketones & Carboxylic Acids',
              notes: 'Nucleophilic addition, Aldol, Cannizzaro, Tollens/Fehling',
              roi: 'Highest yield Organic'
            }
          }
        },
        {
          id: 'p2_b4',
          dateRange: 'Dec 13 – Dec 16',
          startDate: '2026-12-13',
          endDate: '2026-12-16',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Thermodynamics & KTG',
              notes: 'Thermal physics, First & Second law, Work done, Carnot cycle',
              roi: 'Overlap with Chem'
            },
            maths: {
              chapter: 'Differential Equations + Area Under Curve',
              notes: 'Variable separable, Linear DE, Standard bounded areas',
              roi: 'Guaranteed 2 Qs'
            },
            chemistry: {
              chapter: 'Amines + Biomolecules',
              notes: 'Biomolecules = straight NCERT lines; Carbylamine, Diazonium',
              roi: 'Biomolecules = straight NCERT lines'
            }
          }
        },
        {
          id: 'p2_b5',
          dateRange: 'Dec 17 – Dec 20',
          startDate: '2026-12-17',
          endDate: '2026-12-20',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Gravitation + Units, Dimensions & Errors',
              notes: 'Kepler laws, escape speed, vernier/screw gauge errors',
              roi: 'High ROI & easy points'
            },
            maths: {
              chapter: 'Probability',
              notes: 'Conditional probability, Bayes theorem, Binomial Distribution',
              roi: 'Standard Bayes Qs'
            },
            chemistry: {
              chapter: 'Electrochemistry + Thermodynamics (Chem)',
              notes: 'Nernst equation, conductance, ΔG = -nFE, Hess Law',
              roi: 'Physical Chem pillars'
            }
          }
        },
        {
          id: 'p2_mock2',
          dateRange: 'Dec 21',
          startDate: '2026-12-21',
          endDate: '2026-12-21',
          type: 'mock',
          mockNumber: 2,
          title: 'FULL MOCK TEST 2 + Detailed 3-hour analysis',
          taskText: 'Full 3-hour exam simulation (2024 paper) followed by strict 3-hour analysis in Error Book.',
          checklist: [
            { id: 'take_mock', label: 'Take full 3-hour mock test (Simulate exam environment)' },
            { id: 'analyze_errors', label: 'Detailed 3-hour paper analysis (Categorize silly mistakes)' },
            { id: 'log_error_book', label: 'Log every wrong question into the Error Book' }
          ]
        }
      ]
    },
    {
      id: 'phase3',
      number: 3,
      title: 'Patch-Up & Scoring Boost',
      dateRange: 'Dec 22 – Jan 05',
      goal: 'Fix mechanics fundamentals, remaining high-scoring chapters, and clear backlogs.',
      startDate: '2026-12-22',
      endDate: '2027-01-05',
      blocks: [
        {
          id: 'p3_b1',
          dateRange: 'Dec 22 – Dec 25',
          startDate: '2026-12-22',
          endDate: '2026-12-25',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Kinematics 1D/2D + NLM & Work-Energy-Power',
              notes: 'Graphs, relative motion, Newton’s Laws, conservation of energy',
              roi: 'Core mechanics base'
            },
            maths: {
              chapter: 'Straight Lines & Circles',
              notes: 'Standard forms, distance formulas, tangents, family of circles',
              roi: 'Coordinate geometry base'
            },
            chemistry: {
              chapter: 'p-Block + Practical Organic Chem',
              notes: 'Selected trends/reactions per latest syllabus + POC functional test',
              roi: 'Direct NCERT questions'
            }
          }
        },
        {
          id: 'p3_b2',
          dateRange: 'Dec 26 – Dec 28',
          startDate: '2026-12-26',
          endDate: '2026-12-28',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'SHM (Simple Harmonic Motion) + Waves fundamentals',
              notes: 'Spring oscillations, simple pendulum, Doppler effect basics, standing waves',
              roi: 'High yield formulas'
            },
            maths: {
              chapter: 'Binomial Theorem',
              notes: 'Focus on general terms, coefficient comparisons, remainder problems',
              roi: 'General terms & remainders'
            },
            chemistry: {
              chapter: 'Equilibrium',
              notes: 'Chemical equilibrium Kc/Kp + basic Ionic pH & solubility product calculations',
              roi: 'Formula calculation Qs'
            }
          }
        },
        {
          id: 'p3_b3',
          dateRange: 'Dec 29 – Jan 01',
          startDate: '2026-12-29',
          endDate: '2027-01-01',
          type: 'study',
          subjects: {
            physics: {
              chapter: 'Elasticity, Viscosity, Surface Tension',
              notes: 'Quick sweep: Young modulus, Poiseuille flow, Surface energy formulas',
              roi: 'Surface energy formulas'
            },
            maths: {
              chapter: 'Permutations & Combinations',
              notes: 'Selected Mains level (Distribution, rank of word, circular P&C)',
              roi: 'Selected Mains level'
            },
            chemistry: {
              chapter: 'Named Reactions Redo',
              notes: 'Redo all Named Reactions (Wurtz, Aldol, Cannizzaro, Reimer-Tiemann, etc.)',
              roi: 'Master all organic named reactions'
            }
          }
        },
        {
          id: 'p3_b4',
          dateRange: 'Jan 02 – Jan 05',
          startDate: '2027-01-02',
          endDate: '2027-01-05',
          type: 'review_and_mock',
          title: 'Full Backlogs Clearance & Mocks 3 & 4',
          taskText: 'Clean up all remaining topic backlogs and complete 2 full 3-hour mock tests.',
          checklist: [
            { id: 'backlog_sweep', label: 'Full backlogs clearance sweep (pending chapters/notes)' },
            { id: 'mock3', label: 'FULL MOCK TEST 3 (3 hours) + In-depth Error Analysis' },
            { id: 'mock4', label: 'FULL MOCK TEST 4 (3 hours) + In-depth Error Analysis' },
            { id: 'error_book_update', label: 'Update Error Book with all recurrent mistakes' }
          ]
        }
      ]
    },
    {
      id: 'phase4',
      number: 4,
      title: 'The Final 15-Day Lock-In',
      dateRange: 'Jan 06 – Exam Day (Jan 20)',
      goal: 'Peak test conditioning. Strict Rule: NO NEW CHAPTERS. Zero theoretical exploration.',
      strictRule: 'NO NEW CHAPTERS. Zero theoretical exploration.',
      startDate: '2027-01-06',
      endDate: '2027-01-20',
      dailySchedule: [
        {
          slot: 'Morning (9:00 AM – 12:00 PM)',
          title: 'Full-Length PYQ Shift Paper',
          detail: 'Take a full-length 2024/2025/2026 PYQ shift paper in one single 3-hour sitting. Exact exam simulation.',
          badge: 'Test Mode'
        },
        {
          slot: 'Afternoon (02:00 PM – 05:00 PM)',
          title: 'Strict Paper Analysis',
          detail: 'Mark which questions you blundered on (silly errors) versus didn\'t know (concept gaps). Log both.',
          badge: 'Analysis Mode'
        },
        {
          slot: 'Evening (06:00 PM – 09:30 PM)',
          title: 'Triple Revision Routine',
          detail: '1. Re-read NCERT Inorganic & Biomolecules. 2. Revise full Physics Formula Sheet. 3. Re-solve incorrect questions from previous mocks.',
          badge: 'Revision Mode'
        }
      ],
      days: [
        { dayNum: 1, date: '2027-01-06', label: 'Jan 06', paper: '2024 Jan 27 Shift 1' },
        { dayNum: 2, date: '2027-01-07', label: 'Jan 07', paper: '2024 Jan 27 Shift 2' },
        { dayNum: 3, date: '2027-01-08', label: 'Jan 08', paper: '2024 Jan 29 Shift 1' },
        { dayNum: 4, date: '2027-01-09', label: 'Jan 09', paper: '2024 Jan 29 Shift 2' },
        { dayNum: 5, date: '2027-01-10', label: 'Jan 10', paper: '2024 Jan 30 Shift 1' },
        { dayNum: 6, date: '2027-01-11', label: 'Jan 11', paper: '2024 Jan 30 Shift 2' },
        { dayNum: 7, date: '2027-01-12', label: 'Jan 12', paper: '2024 Jan 31 Shift 1' },
        { dayNum: 8, date: '2027-01-13', label: 'Jan 13', paper: '2024 Jan 31 Shift 2' },
        { dayNum: 9, date: '2027-01-14', label: 'Jan 14', paper: '2024 Feb 01 Shift 1' },
        { dayNum: 10, date: '2027-01-15', label: 'Jan 15', paper: '2024 Feb 01 Shift 2' },
        { dayNum: 11, date: '2027-01-16', label: 'Jan 16', paper: '2025 Jan Shift 1' },
        { dayNum: 12, date: '2027-01-17', label: 'Jan 17', paper: '2025 Jan Shift 2' },
        { dayNum: 13, date: '2027-01-18', label: 'Jan 18', paper: '2025 Jan Shift 3' },
        { dayNum: 14, date: '2027-01-19', label: 'Jan 19', paper: 'Formula Sheet & NCERT Rapid Polish' },
        { dayNum: 15, date: '2027-01-20', label: 'Jan 20', paper: 'Exam Day Readiness & Calm Mind' }
      ]
    }
  ]
};

// Export for Node testing & browser script
if (typeof module !== 'undefined' && module.exports) {
  module.exports = JEE_DATA;
}
