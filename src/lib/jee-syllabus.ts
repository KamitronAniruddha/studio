
export const PHYSICS_CHAPTERS = [
  "1. Physics and Measurement",
  "2. Kinematics",
  "3. Laws of Motion",
  "4. Work, Energy and Power",
  "5. Rotational Motion",
  "6. Gravitation",
  "7. Properties of Solids and Liquids",
  "8. Thermodynamics",
  "9. Kinetic Theory of Gases",
  "10. Oscillations and Waves",
  "11. Electrostatics",
  "12. Current Electricity",
  "13. Magnetic Effects of Current and Magnetism",
  "14. Electromagnetic Induction and Alternating Currents",
  "15. Electromagnetic Waves",
  "16. Optics",
  "17. Dual Nature of Matter and Radiation",
  "18. Atoms and Nuclei",
  "19. Electronic Devices",
  "20. Communication Systems",
];

export const JEE_PHYSICAL_CHEMISTRY_CHAPTERS = [
    "1. Some Basic Concepts in Chemistry",
    "2. States of Matter",
    "3. Atomic Structure",
    "4. Chemical Bonding and Molecular Structure",
    "5. Chemical Thermodynamics",
    "6. Solutions",
    "7. Equilibrium",
    "8. Redox Reactions and Electrochemistry",
    "9. Chemical Kinetics",
    "10. Surface Chemistry",
];

export const JEE_ORGANIC_CHEMISTRY_CHAPTERS = [
    "1. Purification and Characterisation of Organic Compounds",
    "2. Some Basic Principles of Organic Chemistry",
    "3. Hydrocarbons",
    "4. Organic Compounds Containing Halogens",
    "5. Organic Compounds Containing Oxygen",
    "6. Organic Compounds Containing Nitrogen",
    "7. Polymers",
    "8. Biomolecules",
    "9. Chemistry in Everyday Life",
];

export const JEE_INORGANIC_CHEMISTRY_CHAPTERS = [
    "1. Classification of Elements and Periodicity in Properties",
    "2. General Principles and Processes of Isolation of Metals",
    "3. Hydrogen",
    "4. s-Block Elements (Alkali and Alkaline Earth Metals)",
    "5. p-Block Elements",
    "6. d- and f-Block Elements",
    "7. Co-ordination Compounds",
    "8. Environmental Chemistry",
    "9. Principles Related to Practical Chemistry",
];

export const MATHEMATICS_CHAPTERS = [
  "1. Sets, Relations, and Functions",
  "2. Complex Numbers and Quadratic Equations",
  "3. Matrices and Determinants",
  "4. Permutations and Combinations",
  "5. Binomial Theorem",
  "6. Sequence and Series",
  "7. Limit, Continuity and Differentiability",
  "8. Integral Calculus",
  "9. Differential Equations",
  "10. Co-ordinate Geometry",
  "11. Three Dimensional Geometry",
  "12. Vector Algebra",
  "13. Statistics and Probability",
  "14. Trigonometry",
  "15. Mathematical Reasoning",
];

export const ALL_JEE_SUBJECTS: Record<string, string[]> = {
  physics: PHYSICS_CHAPTERS,
  "physical-chemistry": JEE_PHYSICAL_CHEMISTRY_CHAPTERS,
  "organic-chemistry": JEE_ORGANIC_CHEMISTRY_CHAPTERS,
  "inorganic-chemistry": JEE_INORGANIC_CHEMISTRY_CHAPTERS,
  mathematics: MATHEMATICS_CHAPTERS,
};
