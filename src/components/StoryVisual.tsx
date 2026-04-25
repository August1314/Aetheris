import { motion, AnimatePresence } from "motion/react";
import { Loader2 } from "lucide-react";

interface StoryVisualProps {
  imageUrl?: string;
  isLoading: boolean;
}

export default function StoryVisual({ imageUrl, isLoading }: StoryVisualProps) {
  return (
    <div className="relative w-full h-[32rem] bg-bg-deep border border-border-subtle overflow-hidden group shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-lg">
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-bg-deep/80 backdrop-blur-sm z-20"
          >
            <div className="w-32 h-1 bg-accent-gold/20 mb-4 overflow-hidden">
              <motion.div 
                animate={{ x: [-128, 128] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="w-full h-full bg-accent-gold"
              />
            </div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-accent-gold font-bold">Visualizing Scene...</p>
            <div className="w-32 h-1 bg-accent-gold/20 mt-4 overflow-hidden">
              <motion.div 
                animate={{ x: [128, -128] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="w-full h-full bg-accent-gold"
              />
            </div>
          </motion.div>
        ) : imageUrl ? (
          <motion.img
            key={imageUrl}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            src={imageUrl}
            alt="Adventure Scene"
            className="w-full h-full object-cover grayscale-[0.2] contrast-[1.1]"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-text-dim/20 font-serif italic text-xl">
             [ The abyss awaits your command ]
          </div>
        )}
      </AnimatePresence>
      
      {/* Design Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-bg-deep via-transparent to-transparent opacity-60 z-10" />
      <div className="absolute bottom-4 left-6 z-20 flex items-center gap-3">
        <span className="bg-accent-gold text-button-text text-[9px] px-2 py-1 font-bold uppercase tracking-widest shadow-xl">
          Scene Art
        </span>
        <div className="h-[1px] w-12 bg-accent-gold/40" />
      </div>
      
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-accent-gold/20" />
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-accent-gold/20" />
    </div>
  );
}
