import { motion, AnimatePresence } from "motion/react";
import { BackgroundConfig } from "../types";

export default function DynamicBackground({ config }: { config?: BackgroundConfig }) {
  if (!config) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Base Gradient Layer */}
      <motion.div
        animate={{
          background: `radial-gradient(circle at 50% 0%, ${config.primaryColor}22 0%, ${config.secondaryColor}11 100%)`,
        }}
        transition={{ duration: 2 }}
        className="absolute inset-0"
      />
      
      {/* Effect Layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={config.effectType}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0"
        >
          {config.effectType === 'mist' && <MistEffect intensity={config.intensity} />}
          {config.effectType === 'stars' && <StarEffect intensity={config.intensity} />}
          {config.effectType === 'particles' && <ParticleEffect intensity={config.intensity} />}
          {config.effectType === 'pulse' && <PulseEffect intensity={config.intensity} primaryColor={config.primaryColor} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function MistEffect({ intensity }: { intensity: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            x: ["-20%", "20%", "-20%"],
            y: ["-10%", "10%", "-10%"],
            rotate: [0, 5, 0],
          }}
          transition={{
            duration: 15 / (intensity || 0.5),
            repeat: Infinity,
            delay: i * 2,
            ease: "easeInOut",
          }}
          className="absolute inset-0 blur-[120px] opacity-20"
          style={{
            background: `radial-gradient(ellipse at ${30 + i * 20}% ${40 + i * 10}%, white 0%, transparent 70%)`,
          }}
        />
      ))}
    </div>
  );
}

function StarEffect({ intensity }: { intensity: number }) {
  return (
    <div className="absolute inset-0">
      {[...Array(50)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: Math.random() }}
          animate={{
            opacity: [0.2, 1, 0.2],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: (Math.random() * 3 + 2) / (intensity || 0.5),
            repeat: Infinity,
            delay: Math.random() * 5,
          }}
          className="absolute w-0.5 h-0.5 bg-white rounded-full"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
          }}
        />
      ))}
    </div>
  );
}

function ParticleEffect({ intensity }: { intensity: number }) {
  return (
    <div className="absolute inset-0">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            y: ["0vh", "-100vh"],
            x: ["0vw", `${(Math.random() - 0.5) * 20}vw`],
            opacity: [0, 0.5, 0],
          }}
          transition={{
            duration: (Math.random() * 10 + 10) / (intensity || 0.5),
            repeat: Infinity,
            delay: Math.random() * 20,
            ease: "linear",
          }}
          className="absolute w-1 h-1 bg-white/20 rounded-full blur-[1px]"
          style={{
            bottom: "-10px",
            left: `${Math.random() * 100}%`,
          }}
        />
      ))}
    </div>
  );
}

function PulseEffect({ intensity, primaryColor }: { intensity: number; primaryColor: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.div
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.1, 0.3, 0.1],
        }}
        transition={{
          duration: 4 / (intensity || 0.5),
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="w-full h-full rounded-full blur-[200px]"
        style={{
          background: primaryColor,
        }}
      />
    </div>
  );
}
