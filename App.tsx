import React, { useState, useRef } from 'react';
import { PlantData, AppView, AnalysisState } from './types';
import { analyzePlantImage } from './services/geminiService';
import { PlantCard } from './components/PlantCard';
import { ChatInterface } from './components/ChatInterface';
import { Leaf, Camera, Upload, Loader2, ImageIcon } from './components/Icons';

function App() {
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [analysis, setAnalysis] = useState<AnalysisState>({
    isLoading: false,
    error: null,
    data: null,
    imagePreview: null
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAnalysis(prev => ({ ...prev, error: 'Upload alstublieft een geldig afbeeldingsbestand.' }));
      return;
    }

    // Convert to Base64
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1]; // Remove data URL prefix

      setAnalysis({
        isLoading: true,
        error: null,
        data: null,
        imagePreview: base64String
      });
      setView(AppView.RESULTS); // Switch view to show loading state

      try {
        const result = await analyzePlantImage(base64Data);
        setAnalysis(prev => ({
          ...prev,
          isLoading: false,
          data: result
        }));
      } catch (err) {
        setAnalysis(prev => ({
          ...prev,
          isLoading: false,
          error: "Kon de plant niet identificeren. Probeer het opnieuw met een duidelijkere foto."
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const resetApp = () => {
    setAnalysis({ isLoading: false, error: null, data: null, imagePreview: null });
    setView(AppView.HOME);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col h-full bg-stone-50 overflow-y-auto">
      {/* Navbar */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={resetApp}>
            <div className="bg-emerald-600 text-white p-1.5 rounded-lg">
              <Leaf size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight text-stone-800">Botanica<span className="text-emerald-600">AI</span></span>
          </div>
          
          <nav className="flex items-center gap-4">
            {view !== AppView.HOME && (
                <button onClick={() => setView(AppView.CHAT)} className="text-stone-600 hover:text-emerald-600 font-medium text-sm transition-colors">
                    Chat
                </button>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col relative">
        
        {/* VIEW: HOME / UPLOAD */}
        {view === AppView.HOME && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
            <div className="max-w-2xl w-full text-center space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-extrabold text-stone-900 tracking-tight">
                  Jouw Persoonlijke <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                    Tuin Expert
                  </span>
                </h1>
                <p className="text-lg text-stone-500 max-w-lg mx-auto">
                  Maak een foto om planten direct te identificeren, gezondheidsanalyses te ontvangen en verzorgingstips te krijgen.
                </p>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-xl border border-stone-100 max-w-md mx-auto transform transition-all hover:scale-[1.01]">
                <div 
                  className="border-2 border-dashed border-stone-300 rounded-2xl bg-stone-50 h-64 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/30 transition-all group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="bg-white p-4 rounded-full shadow-sm group-hover:scale-110 transition-transform duration-300">
                    <Camera size={32} className="text-emerald-600" />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-stone-800">Klik om foto te uploaden</p>
                    <p className="text-sm text-stone-400 mt-1">of sleep hierheen</p>
                  </div>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden" 
                  accept="image/*"
                  onChange={handleFileUpload}
                />
              </div>

              <div className="flex justify-center gap-8 text-stone-400 pt-8">
                 <div className="flex items-center gap-2">
                    <ImageIcon size={16} />
                    <span className="text-sm font-medium">Directe ID</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <Leaf size={16} />
                    <span className="text-sm font-medium">Gezondheids Check</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <Loader2 size={16} />
                    <span className="text-sm font-medium">AI Chat</span>
                 </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: RESULTS & ANALYSIS */}
        {view === AppView.RESULTS && (
          <div className="w-full min-h-full p-4 md:p-8 bg-stone-50">
            {analysis.isLoading ? (
               <div className="flex flex-col items-center justify-center h-[60vh] space-y-6">
                 <div className="relative">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-lg border-2 border-white">
                        {analysis.imagePreview && <img src={analysis.imagePreview} className="w-full h-full object-cover opacity-50" alt="Scanning" />}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="animate-spin text-emerald-600 drop-shadow-md" size={40} />
                    </div>
                 </div>
                 <div className="text-center space-y-2">
                    <h3 className="text-2xl font-bold text-stone-800">Plant wordt geanalyseerd...</h3>
                    <p className="text-stone-500">Soort identificeren en gezondheid controleren</p>
                 </div>
               </div>
            ) : analysis.error ? (
                <div className="flex flex-col items-center justify-center h-[60vh] max-w-md mx-auto text-center space-y-6">
                    <div className="bg-rose-100 p-4 rounded-full text-rose-600">
                        <Camera size={32} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-stone-800 mb-2">Oeps! Er ging iets mis.</h3>
                        <p className="text-stone-600 mb-6">{analysis.error}</p>
                        <button 
                            onClick={resetApp}
                            className="bg-stone-900 text-white px-6 py-3 rounded-full font-medium hover:bg-stone-800 transition-colors"
                        >
                            Probeer Opnieuw
                        </button>
                    </div>
                </div>
            ) : analysis.data ? (
                <PlantCard 
                    data={analysis.data} 
                    imageSrc={analysis.imagePreview} 
                    onChatClick={() => setView(AppView.CHAT)}
                    onReset={resetApp}
                />
            ) : null}
          </div>
        )}

        {/* VIEW: CHAT OVERLAY */}
        {view === AppView.CHAT && (
            <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                <ChatInterface 
                    plantContext={analysis.data} 
                    onClose={() => setView(analysis.data ? AppView.RESULTS : AppView.HOME)} 
                />
            </div>
        )}

      </main>
    </div>
  );
}

export default App;