import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { generateNextScene, generateInitialScene, generateImageUrl } from "../services/adventureService";
import { GameState, Scene } from "../types";
import Sidebar from "./Sidebar";
import StoryVisual from "./StoryVisual";
import DynamicBackground from "./DynamicBackground";
import { LogOut, RefreshCcw, Save, Download, Sun, Moon } from "lucide-react";

interface GameEngineProps {
  initialTheme: string;
  initialStyle: string;
  onExit: () => void;
  loadState?: GameState;
}

export default function GameEngine({ initialTheme, initialStyle, onExit, loadState }: GameEngineProps) {
  const [gameState, setGameState] = useState<GameState>(loadState || {
    inventory: [],
    currentQuest: "Awakening...",
    location: "Initial Locale",
    history: [],
    styleDescriptor: initialStyle,
    reputation: {},
    health: 100,
    theme: initialTheme,
    saveId: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
  });

  const [currentScene, setCurrentScene] = useState<Scene | null>(loadState?.history?.[loadState.history.length - 1] || null);
  const [isLoading, setIsLoading] = useState(!loadState);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loadState) return;

    async function start() {
      try {
        const response = await generateInitialScene(initialTheme, initialStyle);
        const imageUrl = await generateImageUrl(`${response.imagePrompt}, in style of ${initialStyle}`);
        
        const newScene: Scene = {
          id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
          text: response.storyText,
          imageUrl,
          choices: response.choices,
          adventureLog: `Started journey in ${response.newLocation}`,
          backgroundConfig: response.backgroundConfig,
        };

        setCurrentScene(newScene);
        setGameState(prev => ({
          ...prev,
          inventory: response.newInventory,
          currentQuest: response.newQuest,
          location: response.newLocation,
          history: [newScene],
          reputation: response.newReputation,
          health: response.newHealth,
          backgroundConfig: response.backgroundConfig,
        }));
      } catch (error) {
        console.error("Initialization error:", error);
        setError("The archive connection was severed. Please restart the sequence.");
      } finally {
        setIsLoading(false);
      }
    }
    start();
  }, [initialTheme, initialStyle, loadState]);

  useEffect(() => {
    if (isLightMode) {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [isLightMode]);

  const handleSave = () => {
    // Using sessionId for state but unique key for every save to allow branching/multiple slots
    const saveKey = `aetheris_save_${Date.now()}_${gameState.saveId.substring(0, 8)}`;
    const stateWithDate = { ...gameState, saveDate: new Date().toISOString() };
    localStorage.setItem(saveKey, JSON.stringify(stateWithDate));
    setSaveStatus("Journey Archived");
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleChoice = async (choiceText: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    
    try {
      const response = await generateNextScene(gameState, choiceText);
      const imageUrl = await generateImageUrl(`${response.imagePrompt}, in style of ${gameState.styleDescriptor}`);

      const nextScene: Scene = {
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
        text: response.storyText,
        imageUrl,
        choices: response.choices,
        adventureLog: `Action: ${choiceText}`,
        backgroundConfig: response.backgroundConfig,
      };

      setCurrentScene(nextScene);
      setGameState(prev => ({
        ...prev,
        inventory: response.newInventory,
        currentQuest: response.newQuest,
        location: response.newLocation,
        reputation: response.newReputation,
        health: response.newHealth,
        history: [...prev.history, nextScene],
        backgroundConfig: response.backgroundConfig,
      }));

      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Choice error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleTheme = () => setIsLightMode(!isLightMode);

  if (error) {
    return (
      <div className="min-h-screen bg-bg-deep flex flex-col items-center justify-center p-6 gap-8 border-8 border-red-900/20">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-16 h-1 bg-red-500/40 mx-auto" />
          <h2 className="text-3xl font-serif text-red-500/80 italic tracking-tight">System Disruption</h2>
          <p className="text-text-dim text-sm leading-relaxed">{error}</p>
          <button 
            onClick={onExit}
            className="w-full bg-border-subtle hover:bg-accent-gold hover:text-black py-4 rounded font-bold uppercase tracking-widest transition-all text-[10px]"
          >
            Return to Core Title
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-deep flex flex-col items-center justify-center p-6 gap-8 border-8 border-border-subtle">
        <div className="relative">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="w-32 h-32 border-t border-accent-gold/40 rounded-full"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <RefreshCcw className="text-accent-gold/60 animate-spin-slow" size={48} />
          </div>
        </div>
        <div className="text-center space-y-2">
          <p className="text-accent-gold font-serif text-2xl tracking-widest italic animate-pulse">Weaving the Tapestry of Fate</p>
          <p className="text-text-dim text-[10px] uppercase tracking-[0.5em]">Establishing Connection to the Infinite Archive</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] bg-bg-deep overflow-hidden selection:bg-accent-gold selection:text-black transition-colors duration-300 relative">
      <DynamicBackground config={gameState.backgroundConfig} />
      
      <Sidebar 
        inventory={gameState.inventory} 
        currentQuest={gameState.currentQuest} 
        location={gameState.location}
        reputation={gameState.reputation}
        health={gameState.health}
      />

      <main className="flex-1 flex flex-col relative h-full overflow-hidden">
        {/* Header bar */}
        <header className="h-16 md:h-20 flex items-center justify-between px-4 md:px-10 border-b border-border-subtle bg-header-bg/80 backdrop-blur-xl z-20 shrink-0">
          <div className="flex items-center gap-4 truncate">
            <span className="hidden sm:inline text-[11px] font-serif italic text-accent-gold whitespace-nowrap">Vol. {gameState.history.length}</span>
            <h1 className="text-lg md:text-2xl font-serif text-text-main tracking-tight truncate">{gameState.location}</h1>
          </div>
          <div className="flex items-center gap-3 md:gap-6">
            <div className="hidden sm:flex gap-4 text-[10px] tracking-[0.15em] uppercase text-text-dim font-bold">
              <span>Chronicle Alpha</span>
              <span className="text-accent-gold animate-pulse">Active</span>
            </div>
            <div className="hidden sm:block h-6 w-[1px] bg-border-subtle" />
            <div className="flex gap-1 md:gap-2">
              <button 
                onClick={toggleTheme}
                title="Toggle Light/Dark Mode"
                className="p-1.5 md:p-2 text-text-dim hover:text-accent-gold hover:bg-accent-gold/10 rounded-full transition-all"
              >
                {isLightMode ? <Moon size={16} /> : <Sun size={16} />}
              </button>
              <button 
                onClick={handleSave}
                title="Save Journey"
                className="p-1.5 md:p-2 text-text-dim hover:text-accent-gold hover:bg-accent-gold/10 rounded-full transition-all"
              >
                <Save size={16} />
              </button>
              <button 
                onClick={onExit}
                title="Exit to Title"
                className="p-1.5 md:p-2 text-text-dim hover:text-red-500 hover:bg-red-500/10 rounded-full transition-all"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-10 space-y-8 md:space-y-10 custom-scrollbar scroll-smooth touch-pan-y relative z-10">
          <div className="max-w-4xl mx-auto space-y-8 md:space-y-10">
            <StoryVisual imageUrl={currentScene?.imageUrl} isLoading={isProcessing} />

            <AnimatePresence mode="wait">
              <motion.div
                key={currentScene?.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
                className="space-y-8 md:space-y-12 pb-24 md:pb-32"
              >
                <article className="max-w-3xl font-serif text-lg md:text-xl leading-relaxed text-text-main/80">
                  {currentScene?.text ? currentScene.text.split('\n').map((paragraph, i) => (
                    <p key={i} className={`mb-6 ${i === 0 ? 'first-letter:text-4xl md:first-letter:text-5xl first-letter:font-bold first-letter:text-accent-gold first-letter:mr-3 first-letter:float-left' : ''}`}>
                      {paragraph}
                    </p>
                  )) : (
                    <p className="italic text-text-dim">The chronicle data is missing or corrupted...</p>
                  )}
                </article>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 pb-12">
                  {currentScene?.choices.map((choice, i) => (
                    <motion.button
                      key={i}
                      disabled={isProcessing}
                      onClick={() => handleChoice(choice.text)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      whileHover={{ y: -4, borderColor: 'var(--accent-gold)' }}
                      className="group min-h-[6rem] md:min-h-[7rem] border border-border-subtle bg-sidebar-bg p-4 text-left transition-all hover:bg-card-bg shadow-lg disabled:opacity-30 flex flex-col justify-between"
                    >
                      <span className="block text-[9px] text-text-dim uppercase mb-2 tracking-[0.2em] font-black group-hover:text-accent-gold transition-colors">
                        Protocol {String.fromCharCode(65 + i)}
                      </span>
                      <span className="block text-sm font-medium leading-snug group-hover:text-text-main opacity-80 group-hover:opacity-100">
                        {choice.text}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Decorative UI details */}
        <AnimatePresence>
          {saveStatus && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute bottom-20 right-6 z-50 bg-accent-gold text-button-text px-4 py-2 rounded shadow-2xl font-black text-[10px] uppercase tracking-widest border border-white/20"
            >
              {saveStatus}
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="absolute bottom-4 right-6 pointer-events-none z-20">
          <div className="text-[9px] uppercase tracking-widest text-text-dim/60 flex items-center gap-3 font-bold bg-card-bg/40 p-2 rounded backdrop-blur-sm">
            <span>AETHERIS ENGINE CORE v5.1</span>
            <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-accent-gold animate-pulse' : 'bg-accent-gold/20'}`} />
          </div>
        </div>
        
        <div className="absolute bottom-0 inset-x-0 h-32 pointer-events-none bg-gradient-to-t from-bg-deep via-bg-deep/40 to-transparent z-10" />
      </main>
    </div>
  );
}
