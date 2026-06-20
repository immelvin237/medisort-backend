/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WasteCategory, WasteCategoryMeta, ClassificationLog } from "./types";

export const WASTE_CATEGORIES: Record<WasteCategory, WasteCategoryMeta> = {
  sharps: {
    key: "sharps",
    label: "Sharps Waste",
    sub: "HIGH-RISK CLINICAL",
    color: "#e11d48", // Rose Red
    bgBg: "#fff1f2",
    borderColor: "#fecdd3",
    icon: "Syringe",
    binColor: "Yellow (Puncture-resistant container with biohazard emblem)",
    colorCode: "Yellow",
    protocol: "High-heat incineration (>1000°C) or professional Autoclaving prior to safe shredding.",
    risk: "High",
    description: "Puncture-inducing objects including needles, scalpels, lancets, syringe bodies, infusion sets, and broken pharmaceutical glass vials."
  },
  infectious: {
    key: "infectious",
    label: "Infectious Waste",
    sub: "BIOHAZARDOUS",
    color: "#ea580c", // Safety Orange
    bgBg: "#fff7ed",
    borderColor: "#ffedd5",
    icon: "Biohazard",
    binColor: "Yellow bag / Yellow container with official biohazard seal",
    colorCode: "Yellow",
    protocol: "Steam autoclave disinfection followed by controlled sanitary sorting and municipal landfilling.",
    risk: "High",
    description: "Items contaminated with blood or infectious agents: used bandages, clinical dressings, gloves, medical masks, disposable gowns, and cotton swabs."
  },
  pathological: {
    key: "pathological",
    label: "Pathological Waste",
    sub: "ANATOMICAL BIOHAZARD",
    color: "#be185d", // Bright Maroon/Pink
    bgBg: "#fdf2f8",
    borderColor: "#fbcfe8",
    icon: "Skull",
    binColor: "Red airtight container or secure anatomical bag",
    colorCode: "Red",
    protocol: "Strict dual-chamber high-temperature combustion in specialized medical incinerator.",
    risk: "Severe",
    description: "Anatomical parts, tissues, biopsy samples, blood containers, organs, placenta, and surgical residues."
  },
  pharmaceutical: {
    key: "pharmaceutical",
    label: "Pharmaceuticals",
    sub: "CHEMICAL THERAPEUTIC",
    color: "#854d0e", // Deep Ochre Yellow
    bgBg: "#fef9c3",
    borderColor: "#fef08a",
    icon: "Pills",
    binColor: "Brown rigid container labeled for pharmacological discard",
    colorCode: "Brown",
    protocol: "High-temperature pyrolysis or solidification/inertization with cement mixing.",
    risk: "Medium",
    description: "Discarded drugs, expired medicines, discontinued vaccine ampoules, therapeutic chemicals, and contaminated pill containers."
  },
  chemical: {
    key: "chemical",
    label: "Chemical Waste",
    sub: "HAZARDOUS RESIDUE",
    color: "#4f46e5", // Indigo Blue
    bgBg: "#e0e7ff",
    borderColor: "#c7d2fe",
    icon: "FlaskConical",
    binColor: "Orange or leak-proof industrial grade chemical jug",
    colorCode: "Orange",
    protocol: "Neutralization, solvent recycling, or secure encapsulation for hazardous storage.",
    risk: "Medium",
    description: "Toxic or reactive reagents, laboratory testing fluids, disinfectants, sterilizing liquids, and heavy-metal residues."
  },
  general: {
    key: "general",
    label: "General Waste",
    sub: "NON-HAZARDOUS DOMESTIC",
    color: "#16a34a", // Cameroon Green
    bgBg: "#f0fdf4",
    borderColor: "#dcfce7",
    icon: "Trash2",
    binColor: "Black or Blue standard municipal trash bin",
    colorCode: "Black",
    protocol: "Conventional sorting, standard recycling, or urban sanitary landfill disposal.",
    risk: "Low",
    description: "Uncontaminated paper, cardboard boxes, clean water bottles, food wrappers, plastic film wrap, and office/administrative wastes."
  }
};

export const INITIAL_HISTORY: ClassificationLog[] = [
  {
    id: "LOG-489A",
    objectName: "Disposable Syringe with Needle",
    category: "sharps",
    confidence: 0.96,
    analysis: "The AI detected a clear disposable needle and syringe assembly, highlighting the primary hazard of accidental needle-stick injury.",
    riskLevel: "High",
    colorCode: "Yellow",
    recommendations: [
      "Deposit immediately in the yellow puncture-proof container without recapping or manual manipulation.",
      "Store temporary container in a secure cabinet away from patients and unauthorized staff.",
      "Dispose of final load using MINSANTE authorized high-heat clinical incineration."
    ],
    handlingNotes: "Never attempt to recap, bend, or break needles manually. Wear puncture-resistant gloves.",
    timestamp: "2026-06-13 10:45 AM",
    imageUrl: "placeholder_sharps",
    facility: "Hôpital Général de Douala",
    operator: "Dr. Kamga",
    status: "Approved"
  },
  {
    id: "LOG-312B",
    objectName: "Blood Contaminated Bandage",
    category: "infectious",
    confidence: 0.89,
    analysis: "Visual identification of a surgical gauze heavily stained with biological fluid, constituting a direct biohazard vector.",
    riskLevel: "High",
    colorCode: "Yellow",
    recommendations: [
      "Discard directly in the yellow biohazard bag. Avoid overfilling past 3/4 capacity.",
      "Seal bag airtight with an identification tag showing date and department.",
      "Disinfect autoclave charge before sanitary cellular disposal."
    ],
    handlingNotes: "Always handle used dressings with single-use sterile gloves. Wash hands immediately after disposal.",
    timestamp: "2026-06-13 09:12 AM",
    imageUrl: "placeholder_infectious",
    facility: "Hôpital Général de Douala",
    operator: "Inf. Bella",
    status: "Approved"
  },
  {
    id: "LOG-205C",
    objectName: "Expired Insulin Vial Vial",
    category: "pharmaceutical",
    confidence: 0.68,
    analysis: "The glass bottle is marked with typical pharmaceutical label markings representing an active therapeutic agent, indicating a low-level risk of ecological contamination if discarded untreated.",
    riskLevel: "Medium",
    colorCode: "Brown",
    recommendations: [
      "Place into brown rigid pharmaceutical bin with other non-cytotoxic drugs.",
      "Label as low-danger pharmaceutical discard for controlled transport.",
      "Dispose via chemical solid inertization or controlled drug incineration."
    ],
    handlingNotes: "Handle vials carefully to prevent breakage. Do not mix cytotoxic or oncology compounds.",
    timestamp: "2026-06-12 04:30 PM",
    imageUrl: "placeholder_pharma",
    facility: "Hôpital Général de Douala",
    operator: "Dr. Kamga",
    status: "Review Required"
  },
  {
    id: "LOG-190D",
    objectName: "Unusable Lab Chemical Reagent Bottle",
    category: "chemical",
    confidence: 0.81,
    analysis: "High density polyethylene chemical reagent container showing partial liquid and clear warning hazard labels.",
    riskLevel: "Medium",
    colorCode: "Orange",
    recommendations: [
      "Keep bottle hermetically closed in an upright orange safe collection container.",
      "Document current volume and chemical properties on facility transfer invoice.",
      "Send to industrial neutralization or secure burial vault."
    ],
    handlingNotes: "Wear safety goggles and impervious aprons. Work under a ventilation hood in case of leakage.",
    timestamp: "2026-06-12 11:15 AM",
    imageUrl: "placeholder_chemical",
    facility: "Hôpital Général de Douala",
    operator: "Inf. Bella",
    status: "Approved"
  },
  {
    id: "LOG-041E",
    objectName: "Soda Bottle and Clean Packaging",
    category: "general",
    confidence: 0.94,
    analysis: "A typical consumer beverage bottle and paper receipt, completely clear of biological fluids or medical chemical traces.",
    riskLevel: "Low",
    colorCode: "Black / Blue",
    recommendations: [
      "Discard in the standard black municipal waste bin.",
      "Separate of clear plastics into municipal recycling collection if locally available.",
      "Do not mix with clinical or hazardous bio-waste."
    ],
    handlingNotes: "Safe for standard waste handling. Clean plastic can be collected for general recycling.",
    timestamp: "2026-06-11 02:40 PM",
    imageUrl: "placeholder_general",
    facility: "Hôpital Général de Douala",
    operator: "Agent Ngono",
    status: "Approved"
  }
];
