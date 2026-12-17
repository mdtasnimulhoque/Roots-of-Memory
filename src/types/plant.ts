export type Language = 'en' | 'bn';

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface LocalizedList {
  en: string[];
  bn: string[];
}

export type PlantCategory =
  | 'courtyard-sacred'
  | 'herbaceous-marsh'
  | 'trees-bark'
  | 'roots-rhizomes'
  | 'culinary-spices'
  | 'climbers-shrubs';

export type EvidenceTier =
  | 'traditional'
  | 'laboratory'
  | 'preclinical'
  | 'human-research'
  | 'established-clinical';

export interface PlantImage {
  url: string;
  pageUrl: string;
  artist: string;
  license: string;
  caption: LocalizedText;
}

export interface PlantReference {
  title: string;
  source: string;
  url: string;
}

export interface EvidenceAssessment {
  traditionalDocumentation: boolean;
  laboratoryEvidence: boolean;
  preclinicalEvidence: boolean;
  humanResearch: boolean;
  establishedClinicalBenefit: boolean;
  summary: LocalizedText;
}

export interface PlantProfile {
  id: string;
  accessionNumber: string;
  index: number;
  category: PlantCategory;
  bengalHouseholdPresence: LocalizedText;
  identity: {
    englishName: string;
    bengaliName: string;
    bengaliTransliteration: string;
    scientificName: string;
    authority: string;
    family: string;
    synonyms: string[];
    regionalNames: LocalizedText;
    taxonomicNotes: LocalizedText;
  };
  shortSummary: LocalizedText;
  introduction: LocalizedText;
  botanicalDescription: {
    habit: LocalizedText;
    sizeAndForm: LocalizedText;
    stem: LocalizedText;
    leaves: LocalizedText;
    flowers: LocalizedText;
    fruitsAndSeeds: LocalizedText;
    distinguishingFeatures: LocalizedText;
  };
  habitatAndDistribution: {
    nativeRange: LocalizedText;
    wildOrCultivated: LocalizedText;
    typicalHabitats: LocalizedText;
    indianDistribution: LocalizedText;
    westBengalRelevance: LocalizedText;
  };
  cultivationAndGardening: {
    soil: LocalizedText;
    sunlight: LocalizedText;
    water: LocalizedText;
    propagation: LocalizedText;
    seasonality: LocalizedText;
    householdSuitability: LocalizedText;
  };
  partsTraditionallyUsed: LocalizedList;
  traditionalAndCulturalSignificance: LocalizedText;
  traditionallyReportedUses: LocalizedText;
  modernScientificResearch: LocalizedText;
  evidenceAssessment: EvidenceAssessment;
  safetyAndPrecautions: LocalizedText;
  ecologicalAndConservation: LocalizedText;
  interestingFacts: LocalizedList;
  references: PlantReference[];
}
