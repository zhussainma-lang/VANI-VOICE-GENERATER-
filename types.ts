
export enum Language {
  TELUGU = 'Telugu',
  ENGLISH = 'English'
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  providerName: string;
}

export interface HistoryItem {
  id: string;
  text: string;
  language: Language;
  voice: string;
  timestamp: number;
}
