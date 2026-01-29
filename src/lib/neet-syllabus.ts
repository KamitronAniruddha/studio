
import { ALL_JEE_SUBJECTS } from "./jee-syllabus";

export const PHYSICS_CHAPTERS = [
  "1. Units and Measurements",
  "2. Motion in a Straight Line",
  "3. Motion in a Plane",
  "4. Laws of Motion",
  "5. Work, Energy and Power",
  "6. System of Particles and Rotational Motion",
  "7. Gravitation",
  "8. Mechanical Properties of Solids",
  "9. Mechanical Properties of Fluids",
  "10. Thermal Properties of Matter",
  "11. Thermodynamics",
  "12. Kinetic Theory",
  "13. Oscillations",
  "14. Waves",
  "15. Electric Charges and Fields",
  "16. Electrostatic Potential and Capacitance",
  "17. Current Electricity",
  "18. Moving Charges and Magnetism",
  "19. Magnetism and Matter",
  "20. Electromagnetic Induction",
  "21. Alternating Current",
  "22. Electromagnetic Waves",
  "23. Ray Optics and Optical Instruments",
  "24. Wave Optics",
  "25. Dual Nature of Radiation and Matter",
  "26. Atoms",
  "27. Nuclei",
  "28. Semiconductor Electronics",
];

export const PHYSICAL_CHEMISTRY_CHAPTERS = [
  "1. Some Basic Concepts of Chemistry",
  "2. Structure of Atom",
  "3. States of Matter",
  "4. Thermodynamics",
  "5. Equilibrium",
  "6. Redox Reactions",
  "7. Electrochemistry",
  "8. Chemical Kinetics",
  "9. Surface Chemistry",
  "10. The Solid State",
  "11. Solutions",
];

export const ORGANIC_CHEMISTRY_CHAPTERS = [
  "1. Organic Chemistry: Some Basic Principles and Techniques",
  "2. Hydrocarbons",
  "3. Haloalkanes and Haloarenes",
  "4. Alcohols, Phenols and Ethers",
  "5. Aldehydes, Ketones and Carboxylic Acids",
  "6. Amines",
  "7. Biomolecules",
  "8. Polymers",
  "9. Chemistry in Everyday Life",
];

export const INORGANIC_CHEMISTRY_CHAPTERS = [
  "1. Classification of Elements and Periodicity in Properties",
  "2. Chemical Bonding and Molecular Structure",
  "3. Hydrogen",
  "4. s-Block Elements",
  "5. p-Block Elements (Group 13 & 14)",
  "6. p-Block Elements (Group 15, 16, 17, 18)",
  "7. d- and f-Block Elements",
  "8. Coordination Compounds",
  "9. General Principles and Processes of Isolation of Elements",
  "10. Environmental Chemistry",
];

export const BIOLOGY_CHAPTERS = [
  "1. The Living World",
  "2. Biological Classification",
  "3. Plant Kingdom",
  "4. Animal Kingdom",
  "5. Morphology of Flowering Plants",
  "6. Anatomy of Flowering Plants",
  "7. Structural Organisation in Animals",
  "8. Cell: The Unit of Life",
  "9. Biomolecules",
  "10. Cell Cycle and Cell Division",
  "11. Transport in Plants",
  "12. Mineral Nutrition",
  "13. Photosynthesis in Higher Plants",
  "14. Respiration in Plants",
  "15. Plant Growth and Development",
  "16. Digestion and Absorption",
  "17. Breathing and Exchange of Gases",
  "18. Body Fluids and Circulation",
  "19. Excretory Products and their Elimination",
  "20. Locomotion and Movement",
  "21. Neural Control and Coordination",
  "22. Chemical Coordination and Integration",
  "23. Reproduction in Organisms",
  "24. Sexual Reproduction in Flowering Plants",
  "25. Human Reproduction",
  "26. Reproductive Health",
  "27. Principles of Inheritance and Variation",
  "28. Molecular Basis of Inheritance",
  "29. Evolution",
  "30. Human Health and Disease",
  "31. Strategies for Enhancement in Food Production",
  "32. Microbes in Human Welfare",
  "33. Biotechnology: Principles and Processes",
  "34. Biotechnology and its Applications",
  "35. Organisms and Populations",
  "36. Ecosystem",
  "37. Biodiversity and Conservation",
  "38. Environmental Issues",
];

export const ALL_NEET_SUBJECTS: Record<string, string[]> = {
  physics: PHYSICS_CHAPTERS,
  "physical-chemistry": PHYSICAL_CHEMISTRY_CHAPTERS,
  "organic-chemistry": ORGANIC_CHEMISTRY_CHAPTERS,
  "inorganic-chemistry": INORGANIC_CHEMISTRY_CHAPTERS,
  biology: BIOLOGY_CHAPTERS,
};


export const ALL_SUBJECTS = {
    'NEET': ALL_NEET_SUBJECTS,
    'JEE': ALL_JEE_SUBJECTS
}

export function getSyllabus(exam: 'NEET' | 'JEE') {
    return ALL_SUBJECTS[exam];
}
