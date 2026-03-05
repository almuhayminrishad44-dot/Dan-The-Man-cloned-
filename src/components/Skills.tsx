import React from "react";
import { motion } from "motion/react";
import { Sword, Shield, Zap, Wind, X, ChevronRight } from "lucide-react";
import { COLORS } from "../constants";

interface SkillsProps {
  onClose: () => void;
}

const SKILL_CATEGORIES = [
  { id: "strength", name: "STRENGTH", icon: <Sword />, color: "bg-red-500", level: 4, max: 10 },
  { id: "defense", name: "DEFENSE", icon: <Shield />, color: "bg-blue-500", level: 2, max: 10 },
  { id: "speed", name: "SPEED", icon: <Wind />, color: "bg-green-500", level: 6, max: 10 },
  { id: "energy", name: "ENERGY", icon: <Zap />, color: "bg-purple-500", level: 3, max: 10 },
];

export const Skills: React.FC<SkillsProps> = ({ onClose }) => {
  return (
    <div className={`fixed inset-0 bg-gradient-to-br ${COLORS.bg} flex flex-col p-8 z-50`}>
      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-4">
          <Zap className="text-orange-500" size={32} />
          <h2 className="text-4xl font-black text-white italic">SKILL TREE</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-white/60 font-bold">SKILL POINTS: <span className="text-orange-500">5</span></div>
          <button onClick={onClose} className={`p-2 rounded-full ${COLORS.glass} text-white`}>
            <X size={24} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 flex-1">
        {SKILL_CATEGORIES.map(cat => (
          <motion.div
            key={cat.id}
            whileHover={{ scale: 1.02 }}
            className={`p-8 rounded-3xl ${COLORS.glass} flex flex-col gap-6 border border-white/5`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`p-4 rounded-2xl ${cat.color} text-white`}>
                  {React.cloneElement(cat.icon as React.ReactElement, { size: 32 })}
                </div>
                <div className="text-2xl font-black text-white italic">{cat.name}</div>
              </div>
              <div className="text-white/40 font-mono">LVL {cat.level}/{cat.max}</div>
            </div>

            <div className="flex gap-2">
              {Array.from({ length: cat.max }).map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-3 rounded-full ${
                    i < cat.level ? cat.color : "bg-white/10"
                  }`}
                />
              ))}
            </div>

            <div className="flex justify-between items-center mt-auto">
              <div className="text-white/60 text-sm">Next upgrade: +5% {cat.name.toLowerCase()}</div>
              <button className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 ${COLORS.primary} text-white shadow-lg shadow-orange-500/20`}>
                UPGRADE <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
