export interface PlantCare {
  water: string;
  light: string;
  soil: string;
  humidity: string;
  fertilizer: string;
  temperature: string;
}

export interface PlantHealth {
  status: string; // e.g., "Gezond", "Heeft aandacht nodig", "Ziek"
  isHealthy: boolean;
  issues: string[]; // List of detected visual issues
  healthTips: string[]; // Tips specifically for the detected issues
}

export interface PlantData {
  name: string;
  scientificName: string;
  description: string;
  care: PlantCare;
  toxicity: string;
  funFact: string;
  health: PlantHealth;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export enum AppView {
  HOME = 'HOME',
  RESULTS = 'RESULTS',
  CHAT = 'CHAT'
}

export interface AnalysisState {
  isLoading: boolean;
  error: string | null;
  data: PlantData | null;
  imagePreview: string | null;
}