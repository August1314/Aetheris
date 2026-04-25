import { useState, useEffect, MouseEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GameState } from "../types";
import { Save, Trash2 } from "lucide-react";

interface SetupScreenProps {
  onStart: (theme: string, style: string) => void;
  onLoad: (state: GameState) => void;
}

const THEMES = [
  { id: "fantasy", name: "High Fantasy", description: "Knights, magic, and ancient dragons." },
  { id: "cyberpunk", name: "Cyberpunk", description: "Neon lights, hackers, and urban decay." },
  { id: "horror", name: "Eldritch Horror", description: "Unspeakable shadows and cosmic dread." },
  { id: "custom", name: "Custom", description: "Define your own world." },
];

const STYLES = [
  "Grimdark Oil Painting",
  "Vibrant Anime Cell-Shading",
  "Hyper-Realistic Digital Art",
  "Minimalist Ink Sketch",
  "Vintage Illustration",
];

export default function SetupScreen({ onStart, onLoad }: SetupScreenProps) {
  const [theme, setTheme] = useState(THEMES[0].name);
  const [customTheme, setCustomTheme] = useState("");
  const [style, setStyle] = useState(STYLES[0]);
  const [saves, setSaves] = useState<{ key: string; state: GameState }[]>([]);

  useEffect(() => {
    const allSaves = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("aetheris_save_")) {
        const item = localStorage.getItem(key);
        if (item) {
          try {
            allSaves.push({ key, state: JSON.parse(item) });
          } catch (e) {
            console.error("Failed to parse save", key);
          }
        }
      }
    }
    allSaves.sort((a, b) => {
      const dateA = new Date(a.state.saveDate || 0).getTime();
      const dateB = new Date(b.state.saveDate || 0).getTime();
      return dateB - dateA;
    });
    setSaves(allSaves);
  }, []);

  const deleteSave = (key: string, e: MouseEvent) => {
    e.stopPropagation();
    localStorage.removeItem(key);
    setSaves(saves.filter(s => s.key !== key));
  };

  return (
    <div className="min-h-[100dvh] bg-bg-deep flex items-center justify-center p-4 md:p-10 bg-hero-gradient border-4 md:border-8 border-border-subtle transition-colors duration-300 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 my-auto"
      >
        <div className="lg:col-span-4 space-y-8">
          <div className="text-center lg:text-left space-y-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center lg:items-start"
            >
              <div className="w-16 h-1 bg-accent-gold/40 mb-6" />
              <h1 className="text-7xl font-serif gold-gradient-text tracking-tighter">Aetheris</h1>
              <p className="text-text-dim uppercase tracking-[0.4em] text-[10px] font-bold mt-2">The Infinite Chronicle</p>
              <div className="w-16 h-1 bg-accent-gold/40 mt-6" />
            </motion.div>
          </div>

          <div className="bg-sidebar-bg border border-border-subtle p-6 rounded-lg space-y-4">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-text-dim font-black flex items-center gap-2">
              <Save size={12} />
              Saved Chronology
            </h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
              <AnimatePresence initial={false}>
                {saves.length > 0 ? (
                  saves.map((save) => (
                    <motion.button
                      key={save.key}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onClick={() => onLoad(save.state)}
                      className="w-full text-left p-4 rounded border border-border-subtle hover:border-accent-gold/60 bg-bg-deep/40 transition-all group flex justify-between items-center"
                    >
                      <div>
                        <p className="font-serif text-accent-gold">{save.state.theme}</p>
                        <p className="text-[10px] opacity-40 uppercase">{save.state.location}</p>
                        <p className="text-[8px] opacity-20 uppercase mt-1">
                          {save.state.saveDate 
                            ? new Date(save.state.saveDate).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' }) 
                            : 'Unknown Date'}
                        </p>
                      </div>
                      <Trash2 
                        size={14} 
                        className="text-text-dim hover:text-red-500 transition-colors" 
                        onClick={(e) => deleteSave(save.key, e)}
                      />
                    </motion.button>
                  ))
                ) : (
                  <p className="text-[10px] text-text-dim italic text-center py-8">No saved journeys found in the abyss...</p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-8 bg-sidebar-bg border border-border-subtle p-10 rounded-lg shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent-gold/5 blur-3xl rounded-full -mr-16 -mt-16" />

          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-[0.2em] text-text-dim font-black">Select Narrative Realm</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.name)}
                  className={`flex flex-col p-5 rounded border text-left transition-all ${
                    theme === t.name 
                      ? "border-accent-gold bg-accent-gold/5 text-text-main shadow-[0_0_20px_rgba(197,160,89,0.1)]" 
                      : "border-border-subtle bg-transparent text-text-dim hover:border-accent-gold/40"
                  }`}
                >
                  <span className={`font-serif text-lg mb-1 ${theme === t.name ? 'text-accent-gold' : ''}`}>{t.name}</span>
                  <span className="text-[10px] uppercase tracking-wider opacity-60 font-medium">{t.description}</span>
                </button>
              ))}
            </div>
            {theme === "Custom" && (
              <motion.input
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                type="text"
                placeholder="Describe your world (e.g., Solar-punk Wasteland)..."
                className="w-full bg-bg-deep border border-border-subtle p-4 rounded text-sm text-text-main focus:border-accent-gold outline-none transition-all placeholder:text-text-dim/40"
                value={customTheme}
                onChange={(e) => setCustomTheme(e.target.value)}
              />
            )}
          </div>

          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-[0.2em] text-text-dim font-black">Visual Consistency Engine</label>
            <div className="relative group">
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full bg-bg-deep border border-border-subtle p-4 rounded text-sm text-text-main focus:border-accent-gold outline-none transition-all appearance-none cursor-pointer font-serif italic"
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-accent-gold/40">
                ↓
              </div>
            </div>
          </div>

          <button
            onClick={() => onStart(theme === "Custom" ? customTheme : theme, style)}
            disabled={theme === "Custom" && !customTheme}
            className="w-full bg-accent-gold text-button-text py-5 rounded font-black uppercase tracking-[0.3em] hover:bg-white transition-all disabled:opacity-20 disabled:cursor-not-allowed shadow-[0_10px_30px_rgba(197,160,89,0.2)] active:scale-[0.98]"
          >
            Initiate Sequence
          </button>
        </div>
      </motion.div>
    </div>
  );
}
