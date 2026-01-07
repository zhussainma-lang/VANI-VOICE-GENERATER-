
import { VoiceOption } from './types';

export const TELUGU_VOICES: VoiceOption[] = [
  { id: 'Aoede', name: 'Aoede (Soft & Warm)', gender: 'Female', providerName: 'Aoede' },
  { id: 'Kore', name: 'Kore (Energetic)', gender: 'Male', providerName: 'Kore' },
  { id: 'Puck', name: 'Puck (Soft)', gender: 'Male', providerName: 'Puck' },
  { id: 'Charon', name: 'Charon (Deep)', gender: 'Male', providerName: 'Charon' },
];

export const ENGLISH_VOICES: VoiceOption[] = [
  { id: 'Aoede', name: 'Aoede (Clear)', gender: 'Female', providerName: 'Aoede' },
  { id: 'Kore', name: 'Kore (Friendly)', gender: 'Male', providerName: 'Kore' },
  { id: 'Puck', name: 'Puck (Gentle)', gender: 'Male', providerName: 'Puck' },
  { id: 'Charon', name: 'Charon (Formal)', gender: 'Male', providerName: 'Charon' },
  { id: 'Fenrir', name: 'Fenrir (Bold)', gender: 'Male', providerName: 'Fenrir' },
  { id: 'Zephyr', name: 'Zephyr (Crisp)', gender: 'Male', providerName: 'Zephyr' },
];

export const SAMPLE_TEXTS = {
  Telugu: "నమస్కారం! వాణి యాప్‌కు స్వాగతం. ఇది తెలుగు టెక్స్ట్-టు-స్పీచ్ జనరేటర్.",
  English: "Hello! Welcome to Vani. This is an English text-to-speech generator."
};
