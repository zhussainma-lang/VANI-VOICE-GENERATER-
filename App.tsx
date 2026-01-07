
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Language, HistoryItem } from './types';
import { TELUGU_VOICES, ENGLISH_VOICES, SAMPLE_TEXTS } from './constants';
import { decodeBase64, decodeAudioData } from './services/audioService';

const App: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_TEXTS.Telugu);
  const [language, setLanguage] = useState<Language>(Language.TELUGU);
  const [selectedVoice, setSelectedVoice] = useState<string>('Aoede');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);

  const voices = language === Language.TELUGU ? TELUGU_VOICES : ENGLISH_VOICES;

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setText(SAMPLE_TEXTS[lang]);
    const currentList = lang === Language.TELUGU ? TELUGU_VOICES : ENGLISH_VOICES;
    if (!currentList.find(v => v.id === selectedVoice)) {
        setSelectedVoice(currentList[0].id);
    }
  };

  const generateSpeech = async () => {
    if (!text.trim()) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const prompt = language === Language.TELUGU 
        ? `Read the following Telugu text naturally: ${text}`
        : `Read the following English text naturally: ${text}`;

      // FIX: Corrected typo 'responseModalalities' and removed extra 'a'
      // Gemini 2.5 Flash TTS specifically requires this configuration
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        throw new Error("No audio data received from API. Check if your API key has access to the TTS preview model.");
      }

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      const audioBuffer = await decodeAudioData(
        decodeBase64(base64Audio),
        audioContextRef.current,
        24000,
        1
      );

      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.start();

      const newItem: HistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        text: text.slice(0, 50) + (text.length > 50 ? '...' : ''),
        language,
        voice: selectedVoice,
        timestamp: Date.now(),
      };
      setHistory(prev => [newItem, ...prev].slice(0, 10));

    } catch (err: any) {
      console.error("API Error Details:", err);
      setError(err.message || "An error occurred while generating speech (Error 400).");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
      <header className="mb-10 text-center">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200">
          <i className="fas fa-microphone-lines text-white text-3xl"></i>
        </div>
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Vani <span className="text-indigo-600">వాణి</span></h1>
        <p className="mt-2 text-slate-500 font-medium">Professional Telugu & English Text-to-Speech</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 transition-all hover:shadow-md">
            
            <div className="flex items-center space-x-2 mb-6 p-1 bg-slate-100 rounded-xl w-fit">
              <button
                onClick={() => handleLanguageChange(Language.TELUGU)}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${language === Language.TELUGU ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Telugu
              </button>
              <button
                onClick={() => handleLanguageChange(Language.ENGLISH)}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${language === Language.ENGLISH ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                English
              </button>
            </div>

            <div className="relative mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Input Text</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={language === Language.TELUGU ? "ఇక్కడ వచనాన్ని టైప్ చేయండి..." : "Type your text here..."}
                className={`w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none text-lg ${language === Language.TELUGU ? 'telugu-font' : ''}`}
              />
              <div className="absolute bottom-4 right-4 text-xs text-slate-400 font-medium">
                {text.length} characters
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-end gap-4">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Select Voice</label>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-700 appearance-none"
                >
                  {voices.map(v => (
                    <option key={v.id} value={v.id}>{v.name} ({v.gender})</option>
                  ))}
                </select>
              </div>
              <button
                onClick={generateSpeech}
                disabled={isLoading || !text.trim()}
                className={`flex-1 md:flex-none md:px-10 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3`}
              >
                {isLoading ? (
                  <>
                    <i className="fas fa-circle-notch fa-spin"></i>
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-play"></i>
                    <span>Generate Speech</span>
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl text-sm flex items-center space-x-2 border border-red-100">
                <i className="fas fa-exclamation-circle"></i>
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <i className="fas fa-history text-indigo-600"></i>
              <span>Recent History</span>
            </h2>
            <div className="space-y-3">
              {history.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-sm italic">
                  No generated clips yet.
                </div>
              ) : (
                history.map(item => (
                  <div key={item.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 transition-colors group">
                    <p className={`text-sm text-slate-700 line-clamp-2 mb-1 ${item.language === Language.TELUGU ? 'telugu-font' : ''}`}>
                      {item.text}
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[10px] uppercase font-bold text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-100">
                        {item.language} • {item.voice}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-100">
            <h3 className="font-bold text-lg mb-2">Tips for Quality</h3>
            <ul className="text-sm space-y-2 opacity-90">
              <li className="flex items-start space-x-2">
                <i className="fas fa-check-circle mt-1"></i>
                <span>Use correct punctuation for natural pauses.</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="fas fa-check-circle mt-1"></i>
                <span>Ensure Telugu characters are typed correctly.</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="fas fa-check-circle mt-1"></i>
                <span>Try the <b>Aoede</b> voice for a clear female tone.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <footer className="mt-16 text-center text-slate-400 text-sm">
        <p>© 2024 Vani TTS. Powered by Gemini 2.5 Flash TTS.</p>
      </footer>
    </div>
  );
};

export default App;
