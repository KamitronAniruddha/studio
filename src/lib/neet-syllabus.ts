
import { ALL_JEE_SUBJECTS } from "./jee-syllabus";

export const PHYSICS_CHAPTERS = [
  "Units and Measurements",
  "Motion in a Straight Line",
  "Motion in a Plane",
  "Laws of Motion",
  "Work, Energy and Power",
  "System of Particles and Rotational Motion",
  "Gravitation",
  "Mechanical Properties of Solids",
  "Mechanical Properties of Fluids",
  "Thermal Properties of Matter",
  "Thermodynamics",
  "Kinetic Theory",
  "Oscillations",
  "Waves",
  "Electric Charges and Fields",
  "Electrostatic Potential and Capacitance",
  "Current Electricity",
  "Moving Charges and Magnetism",
  "Magnetism and Matter",
  "Electromagnetic Induction",
  "Alternating Current",
  "Electromagnetic Waves",
  "Ray Optics and Optical Instruments",
  "Wave Optics",
  "Dual Nature of Radiation and Matter",
  "Atoms",
  "Nuclei",
  "Semiconductor Electronics",
];

export const PHYSICAL_CHEMISTRY_CHAPTERS = [
  "Some Basic Concepts of Chemistry",
  "Structure of Atom",
  "States of Matter",
  "Thermodynamics",
  "Equilibrium",
  "Redox Reactions",
  "Electrochemistry",
  "Chemical Kinetics",
  "Surface Chemistry",
  "The Solid State",
  "Solutions",
];

export const ORGANIC_CHEMISTRY_CHAPTERS = [
  "Organic Chemistry: Some Basic Principles and Techniques",
  "Hydrocarbons",
  "Haloalkanes and Haloarenes",
  "Alcohols, Phenols and Ethers",
  "Aldehydes, Ketones and Carboxylic Acids",
  "Amines",
  "Biomolecules",
  "Polymers",
  "Chemistry in Everyday Life",
];

export const INORGANIC_CHEMISTRY_CHAPTERS = [
  "Classification of Elements and Periodicity in Properties",
  "Chemical Bonding and Molecular Structure",
  "Hydrogen",
  "s-Block Elements",
  "p-Block Elements (Group 13 & 14)",
  "p-Block Elements (Group 15, 16, 17, 18)",
  "d- and f-Block Elements",
  "Coordination Compounds",
  "General Principles and Processes of Isolation of Elements",
  "Environmental Chemistry",
];

export const BIOLOGY_CHAPTERS = [
  "The Living World",
  "Biological Classification",
  "Plant Kingdom",
  "Animal Kingdom",
  "Morphology of Flowering Plants",
  "Anatomy of Flowering Plants",
  "Structural Organisation in Animals",
  "Cell: The Unit of Life",
  "Biomolecules",
  "Cell Cycle and Cell Division",
  "Transport in Plants",
  "Mineral Nutrition",
  "Photosynthesis in Higher Plants",
  "Respiration in Plants",
  "Plant Growth and Development",
  "Digestion and Absorption",
  "Breathing and Exchange of Gases",
  "Body Fluids and Circulation",
  "Excretory Products and their Elimination",
  "Locomotion and Movement",
  "Neural Control and Coordination",
  "Chemical Coordination and Integration",
  "Reproduction in Organisms",
  "Sexual Reproduction in Flowering Plants",
  "Human Reproduction",
  "Reproductive Health",
  "Principles of Inheritance and Variation",
  "Molecular Basis of Inheritance",
  "Evolution",
  "Human Health and Disease",
  "Strategies for Enhancement in Food Production",
  "Microbes in Human Welfare",
  "Biotechnology: Principles and Processes",
  "Biotechnology and its Applications",
  "Organisms and Populations",
  "Ecosystem",
  "Biodiversity and Conservation",
  "Environmental Issues",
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
