import { Package, MapPin, Shield, Zap, Users } from "lucide-react";
import { motion } from "motion/react";

interface SidebarProps {
  inventory: string[];
  currentQuest: string;
  location: string;
  reputation: Record<string, number>;
  health: number;
}

export default function Sidebar({ inventory, currentQuest, location, reputation, health }: SidebarProps) {
  return (
    <aside className="hidden lg:flex w-80 h-full bg-sidebar-bg border-r border-border-subtle flex flex-col shadow-2xl shrink-0 text-text-main">
      {/* Header section */}
      <div className="p-6 border-b border-border-subtle">
        <div className="text-[10px] uppercase tracking-widest text-accent-gold mb-1 font-semibold italic flex items-center gap-2">
          <MapPin size={10} />
          Current Path
        </div>
        <h2 className="font-serif text-xl gold-gradient-text">{location}</h2>
      </div>

      <div className="flex-1 p-6 space-y-8 overflow-y-auto custom-scrollbar">
        {/* QUEST SECTION */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-text-dim">
            <Zap size={10} />
            <span>Current Quest</span>
          </div>
          <div className="bg-card-bg p-4 rounded border-l-2 border-accent-gold shadow-lg">
            <p className="text-sm text-[#b0b0b0] leading-relaxed italic">"{currentQuest}"</p>
          </div>
        </section>

        {/* REPUTATION SECTION */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-text-dim">
            <Users size={10} />
            <span>Factions & Reputation</span>
          </div>
          <div className="space-y-2">
            {Object.entries(reputation).map(([faction, score], i) => (
              <motion.div 
                key={faction}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center justify-between text-xs bg-bg-deep/50 p-2 rounded border border-border-subtle"
              >
                <span className="font-medium opacity-80">{faction}</span>
                <span className={`${score >= 0 ? 'text-green-500/80' : 'text-red-500/80'}`}>
                  {score > 0 ? '+' : ''}{score}
                </span>
              </motion.div>
            ))}
            {Object.keys(reputation).length === 0 && (
              <p className="text-[10px] text-text-dim italic">Neutral standing with all factions...</p>
            )}
          </div>
        </section>

        {/* INVENTORY SECTION */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-text-dim">
            <Package size={10} />
            <span>Inventory ({inventory.length}/10)</span>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {inventory.map((item, index) => (
              <motion.div
                key={`${item}-${index}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 p-2 bg-card-bg/50 rounded border border-border-subtle group hover:border-accent-gold/40 transition-all cursor-default"
              >
                <div className="w-8 h-8 bg-border-subtle flex items-center justify-center text-accent-gold text-xs shadow-inner">
                  {item.toLowerCase().includes('blade') || item.toLowerCase().includes('dagger') ? '⚔️' : 
                   item.toLowerCase().includes('key') ? '🔑' : 
                   item.toLowerCase().includes('map') || item.toLowerCase().includes('scroll') ? '📜' : '📦'}
                </div>
                <span className="text-[11px] font-medium tracking-wide opacity-80 group-hover:opacity-100">{item}</span>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      {/* SYSTEM INTEGRITY / HEALTH */}
      <div className="p-6 bg-system-bar border-t border-border-subtle">
        <div className="flex justify-between text-[10px] text-text-dim uppercase tracking-widest mb-2 font-bold">
          <span className="flex items-center gap-2"><Shield size={10} /> Integrity</span>
          <span className={health < 30 ? 'text-red-500' : 'text-accent-gold'}>{health}%</span>
        </div>
        <div className="w-full bg-border-subtle h-1.5 rounded-full overflow-hidden shadow-inner">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${health}%` }}
            className={`h-full transition-all duration-500 ${health < 30 ? 'bg-red-500' : 'bg-accent-gold'}`}
          />
        </div>
      </div>
    </aside>
  );
}
