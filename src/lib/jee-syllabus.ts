
export const PHYSICS_CHAPTERS = [
  "Physics and Measurement",
  "Kinematics",
  "Laws of Motion",
  "Work, Energy and Power",
  "Rotational Motion",
  "Gravitation",
  "Properties of Solids and Liquids",
  "Thermodynamics",
  "Kinetic Theory of Gases",
  "Oscillations and Waves",
  "Electrostatics",
  "Current Electricity",
  "Magnetic Effects of Current and Magnetism",
  "Electromagnetic Induction and Alternating Currents",
  "Electromagnetic Waves",
  "Optics",
  "Dual Nature of Matter and Radiation",
  "Atoms and Nuclei",
  "Electronic Devices",
  "Communication Systems",
];

export const JEE_PHYSICAL_CHEMISTRY_CHAPTERS = [
    "Some Basic Concepts in Chemistry",
    "States of Matter",
    "Atomic Structure",
    "Chemical Bonding and Molecular Structure",
    "Chemical Thermodynamics",
    "Solutions",
    "Equilibrium",
    "Redox Reactions and Electrochemistry",
    "Chemical Kinetics",
    "Surface Chemistry",
];

export const JEE_ORGANIC_CHEMISTRY_CHAPTERS = [
    "Purification and Characterisation of Organic Compounds",
    "Some Basic Principles of Organic Chemistry",
    "Hydrocarbons",
    "Organic Compounds Containing Halogens",
    "Organic Compounds Containing Oxygen",
    "Organic Compounds Containing Nitrogen",
    "Polymers",
    "Biomolecules",
    "Chemistry in Everyday Life",
];

export const JEE_INORGANIC_CHEMISTRY_CHAPTERS = [
    "Classification of Elements and Periodicity in Properties",
    "General Principles and Processes of Isolation of Metals",
    "Hydrogen",
    "s-Block Elements (Alkali and Alkaline Earth Metals)",
    "p-Block Elements",
    "d- and f-Block Elements",
    "Co-ordination Compounds",
    "Environmental Chemistry",
    "Principles Related to Practical Chemistry",
];

export const MATHEMATICS_CHAPTERS = [
  "Sets, Relations, and Functions",
  "Complex Numbers and Quadratic Equations",
  "Matrices and Determinants",
  "Permutations and Combinations",
  "Binomial Theorem",
  "Sequence and Series",
  "Limit, Continuity and Differentiability",
  "Integral Calculus",
  "Differential Equations",
  "Co-ordinate Geometry",
  "Three Dimensional Geometry",
  "Vector Algebra",
  "Statistics and Probability",
  "Trigonometry",
  "Mathematical Reasoning",
];

export const ALL_JEE_SUBJECTS: Record<string, string[]> = {
  physics: PHYSICS_CHAPTERS,
  "physical-chemistry": JEE_PHYSICAL_CHEMISTRY_CHAPTERS,
  "organic-chemistry": JEE_ORGANIC_CHEMISTRY_CHAPTERS,
  "inorganic-chemistry": JEE_INORGANIC_CHEMISTRY_CHAPTERS,
  mathematics: MATHEMATICS_CHAPTERS,
};
