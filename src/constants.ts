import { PowderData, PowderType, FingerprintPattern, MinutiaeType, FiberType, BloodType } from './types';

export const POWDERS: Record<PowderType, PowderData> = {
  'Baking Soda': {
    name: 'Baking Soda',
    water: 'Dissolves, clear solution',
    vinegar: 'Fizzes/bubbles vigorously (CO2 release)',
    iodine: 'No reaction (remains brown)',
    ph: '9 (Basic)',
    appearance: 'White, fine, soft powder',
    mixability: 2,
    rf: 0.6,
    imageUrl: 'https://picsum.photos/seed/bakingsoda/400/400?grayscale&blur=2'
  },
  'Table Salt': {
    name: 'Table Salt',
    water: 'Dissolves, clear solution',
    vinegar: 'No reaction',
    iodine: 'No reaction (remains brown)',
    ph: '7 (Neutral)',
    appearance: 'White, square crystalline grains',
    mixability: 1,
    rf: 0.1,
    imageUrl: 'https://picsum.photos/seed/salt/400/400?grayscale&blur=2'
  },
  'Sugar': {
    name: 'Sugar',
    water: 'Dissolves, clear solution',
    vinegar: 'No reaction',
    iodine: 'No reaction (remains brown)',
    ph: '7 (Neutral)',
    appearance: 'White, irregular/rectangular crystalline grains',
    mixability: 1,
    rf: 0.2,
    imageUrl: 'https://picsum.photos/seed/sugar/400/400?grayscale&blur=2'
  },
  'Cornstarch': {
    name: 'Cornstarch',
    water: 'Insoluble, forms a thick, squeaky, non-Newtonian fluid',
    vinegar: 'No reaction',
    iodine: 'Turns deep purple/black (high starch)',
    ph: '7 (Neutral)',
    appearance: 'Pure white, very fine, squeaky texture',
    mixability: 5,
    rf: 0.5,
    imageUrl: 'https://picsum.photos/seed/cornstarch/400/400?grayscale&blur=2'
  },
  'Gypsum': {
    name: 'Gypsum',
    water: 'Insoluble, hardens into a solid over time',
    vinegar: 'No reaction',
    iodine: 'No reaction (remains brown)',
    ph: '7 (Neutral)',
    appearance: 'White, very fine, soft powder',
    mixability: 4,
    rf: 0.3,
    imageUrl: 'https://picsum.photos/seed/gypsum/400/400?grayscale&blur=2'
  },
  'Calcium Carbonate': {
    name: 'Calcium Carbonate',
    water: 'Insoluble, sinks to bottom',
    vinegar: 'Fizzes slightly/slowly',
    iodine: 'No reaction (remains brown)',
    ph: '9 (Basic)',
    appearance: 'White, fine, chalky powder',
    mixability: 2,
    rf: 0.7,
    imageUrl: 'https://picsum.photos/seed/calciumcarbonate/400/400?grayscale&blur=2'
  },
  'Talc': {
    name: 'Talc',
    water: 'Insoluble, floats or sinks slowly, greasy feel',
    vinegar: 'No reaction',
    iodine: 'No reaction (remains brown)',
    ph: '7 (Neutral)',
    appearance: 'White, very fine, slippery powder',
    mixability: 3,
    rf: 0.4,
    imageUrl: 'https://picsum.photos/seed/talc/400/400?grayscale&blur=2'
  },
  'Sand': {
    name: 'Sand',
    water: 'Insoluble, sinks to bottom',
    vinegar: 'No reaction',
    iodine: 'No reaction (remains brown)',
    ph: '7 (Neutral)',
    appearance: 'Tan/brown/white, gritty, distinct grains',
    mixability: 1,
    rf: 0.8,
    imageUrl: 'https://picsum.photos/seed/sand/400/400?grayscale&blur=2'
  },
  'Yeast': {
    name: 'Yeast',
    water: 'Soluble-ish, cloudy solution, distinct smell',
    vinegar: 'No reaction',
    iodine: 'No reaction (remains brown)',
    ph: '6 (Slightly Acidic)',
    appearance: 'Tan, small granular pellets',
    mixability: 2,
    rf: 0.9,
    imageUrl: 'https://picsum.photos/seed/yeast/400/400?grayscale&blur=2'
  },
  'Vitamin C': {
    name: 'Vitamin C',
    water: 'Dissolves, clear solution',
    vinegar: 'No reaction',
    iodine: 'Clears iodine (turns it clear)',
    ph: '2 (Highly Acidic)',
    appearance: 'White, fine powder or small crystals',
    mixability: 1,
    rf: 0.15,
    imageUrl: 'https://picsum.photos/seed/vitaminc/400/400?grayscale&blur=2'
  },
  'Iron Filings': {
    name: 'Iron Filings',
    water: 'Insoluble, sinks, magnetic',
    vinegar: 'No reaction',
    iodine: 'No reaction',
    ph: '7 (Neutral)',
    appearance: 'Black, metallic, small shards',
    mixability: 1,
    rf: 0.05,
    imageUrl: 'https://picsum.photos/seed/ironfilings/400/400?grayscale&blur=2'
  },
  'Aluminum Powder': {
    name: 'Aluminum Powder',
    water: 'Insoluble, floats or sinks, metallic',
    vinegar: 'No reaction',
    iodine: 'No reaction',
    ph: '7 (Neutral)',
    appearance: 'Silver/grey, metallic, fine powder',
    mixability: 1,
    rf: 0.12,
    imageUrl: 'https://picsum.photos/seed/aluminumpowder/400/400?grayscale&blur=2'
  },
  'Plant Ash': {
    name: 'Plant Ash',
    water: 'Partially soluble, grey solution',
    vinegar: 'Slight fizz',
    iodine: 'No reaction',
    ph: '11 (Highly Basic)',
    appearance: 'Grey, fine, clumpy powder',
    mixability: 2,
    rf: 0.55,
    imageUrl: 'https://picsum.photos/seed/plantash/400/400?grayscale&blur=2'
  }
};

export const FINGERPRINT_PATTERNS: FingerprintPattern[] = [
  'Plain Arch', 'Tented Arch', 'Ulnar Loop', 'Radial Loop', 
  'Plain Whorl', 'Double Loop Whorl', 'Central Pocket Whorl', 'Accidental Whorl'
];

export const MINUTIAE_TYPES: MinutiaeType[] = [
  'Ridge Ending', 'Bifurcation', 'Ridge Dot', 'Island', 'Spur', 'Delta', 'Eye', 'Trifurcation'
];

export const FIBER_TYPES: FiberType[] = [
  'Cotton', 'Wool', 'Silk', 'Linen', 'Nylon', 'Polyester', 'Acrylic', 'Spandex'
];

export const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const CRIMES = [
  {
    title: "The Stolen Scholarship Fund",
    description: "The school's scholarship fund box was found empty this morning. A white powder was found near the lock, and a single fingerprint was lifted from the lid. A note left behind had ink that seems to match one of the suspects' pens.",
    imageUrl: 'https://picsum.photos/seed/scholarship/800/400?grayscale&blur=1'
  },
  {
    title: "The Lab Break-In",
    description: "Someone broke into the chemistry lab and mixed up all the reagents. A mysterious powder was spilled on the floor, and a fingerprint was found on a beaker. A logbook entry was forged using a specific ink.",
    imageUrl: 'https://picsum.photos/seed/labbreakin/800/400?grayscale&blur=1'
  },
  {
    title: "The Cafeteria Caper",
    description: "The secret recipe for the school's famous cookies was stolen from the kitchen. The thief left behind some baking ingredients (powder), a fingerprint on the pantry door, and a list of 'demands' written in ink.",
    imageUrl: 'https://picsum.photos/seed/cafeteria/800/400?grayscale&blur=1'
  },
  {
    title: "The Art of Deception",
    description: "At 9:15 p.m., security at the Aurora Fine Arts Museum responded to a silent alarm. The display case for a 2,500-year-old gold ceremonial mask shattered. Fine white dust was found coating the display pedestal.",
    imageUrl: 'https://picsum.photos/seed/museum/800/400?grayscale&blur=1'
  },
  {
    title: "Deep Sea Deception",
    description: "At 3:40 a.m., the offshore marine research platform Pelagia reported a break-in to its restricted lab. A container holding critical prototype material was stolen. Investigators found suspicious powder residues on lab counters.",
    imageUrl: 'https://picsum.photos/seed/deepsea/800/400?grayscale&blur=1'
  }
];

export const SUSPECT_NAMES = [
  "Professor Plum", "Dr. Cyan", "Agent Amber", "Officer Onyx", 
  "Chef Crimson", "Janitor Jade", "Librarian Lavender", "Coach Cobalt",
  "Leona Cross", "Victor Raines", "Sasha Yuen", "Marco Diaz",
  "Dr. Soren Vale", "Marina Alvarez", "Kyle Brennan", "Jada Price"
];
