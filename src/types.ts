export type PowderType = 
  | 'Baking Soda' 
  | 'Table Salt' 
  | 'Sugar' 
  | 'Cornstarch' 
  | 'Gypsum' 
  | 'Calcium Carbonate' 
  | 'Talc' 
  | 'Sand' 
  | 'Yeast' 
  | 'Vitamin C' 
  | 'Iron Filings' 
  | 'Aluminum Powder' 
  | 'Plant Ash';

export type FingerprintPattern = 
  | 'Plain Arch' 
  | 'Tented Arch' 
  | 'Ulnar Loop' 
  | 'Radial Loop' 
  | 'Plain Whorl' 
  | 'Double Loop Whorl'
  | 'Central Pocket Whorl'
  | 'Accidental Whorl';

export type MinutiaeType = 
  | 'Ridge Ending' 
  | 'Bifurcation' 
  | 'Ridge Dot' 
  | 'Island' 
  | 'Spur' 
  | 'Delta' 
  | 'Eye' 
  | 'Trifurcation';

export type FiberType = 
  | 'Cotton' 
  | 'Wool' 
  | 'Silk' 
  | 'Linen' 
  | 'Nylon' 
  | 'Polyester' 
  | 'Acrylic' 
  | 'Spandex';

export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface PowderData {
  name: PowderType;
  water: string;
  vinegar: string;
  iodine: string;
  ph: string;
  appearance: string;
  mixability: number; // 1 (Easy) to 5 (Hard)
  rf: number; // Retention factor for chromatography
  imageUrl: string;
}

export interface Suspect {
  id: string;
  name: string;
  occupation: string;
  fingerprint: FingerprintPattern;
  minutiae: MinutiaeType;
  inkRf: number;
  fiber: FiberType;
  bloodType: BloodType;
  motive: string;
  imageUrl: string;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  suspects: Suspect[];
  evidence: {
    powder: PowderType;
    fingerprint: FingerprintPattern;
    minutiae: MinutiaeType;
    inkRf: number;
    fiber: FiberType;
    bloodType: BloodType;
  };
  correctSuspectId: string;
}
