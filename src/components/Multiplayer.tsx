import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Users, Globe, Lock, X, Play, Shield, Trophy } from "lucide-react";
import { COLORS, GAME_CONFIG } from "../constants";

interface MultiplayerProps {
  onClose: () => void;
}

export const Multiplayer: React.FC<MultiplayerProps> = ({ onClose }) => {
  const [mode, setMode] = useState<"lobby" | "searching" | "playing">("lobby");
  const [ping, setPing] = useState(45);
  const [rank, setRank] = useState("GOLD II");

  useEffect(() => {
    if (mode === "searching") {
      const timer = setTimeout(() => setMode("playing"), 3000);
      return () => clearTimeout(timer);
    }
  }, [mode]);

  return (
    <div className={`fixed inset-0 bg-gradient-to-br ${COLORS.bg} flex flex-col p-8 z-50`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <Users className="text-orange-500" size={32} />
          <h2 className="text-4xl font-black text-white italic">MULTIPLAYER ARENA</h2>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-blue-400 font-mono text-sm">
            <Globe size={16} /> PING: {ping}ms
          </div>
          <button onClick={onClose} className={`p-2 rounded-full ${COLORS.glass} text-white`}>
            <X size={24} />
          </button>
        </div>
      </div>

      {mode === "lobby" && (
        <div className="flex-1 flex gap-8">
          {/* Left: Player Card */}
          <div className={`w-1/3 p-8 rounded-3xl ${COLORS.glass} flex flex-col items-center gap-6 border border-white/5`}>
            <div className="w-48 h-48 rounded-full bg-orange-500 border-8 border-white/10 flex items-center justify-center overflow-hidden">
               <img src="https://picsum.photos/seed/warrior/200/200" alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-black text-white italic">SHADOW_WARRIOR</h3>
              <div className="flex items-center justify-center gap-2 text-orange-500 font-bold mt-2">
                <Trophy size={20} /> {rank}
              </div>
            </div>
            <div className="w-full grid grid-cols-2 gap-4 mt-auto">
              <StatBox label="WINS" value="142" />
              <StatBox label="LOSSES" value="89" />
              <StatBox label="K/D" value="1.6" />
              <StatBox label="STREAK" value="5" />
            </div>
          </div>

          {/* Right: Matchmaking Options */}
          <div className="flex-1 flex flex-col gap-6">
            <MatchOption 
              title="RANKED 1v1" 
              desc="Compete for rank and glory" 
              icon={<Shield size={32} />} 
              onClick={() => setMode("searching")}
              primary
            />
            <MatchOption 
              title="CASUAL 1v1" 
              desc="Practice your skills without risk" 
              icon={<Users size={32} />} 
              onClick={() => setMode("searching")}
            />
            <MatchOption 
              title="PRIVATE MATCH" 
              desc="Play with friends using a code" 
              icon={<Lock size={32} />} 
              onClick={() => {}}
            />
          </div>
        </div>
      )}

      {mode === "searching" && (
        <div className="flex-1 flex flex-col items-center justify-center gap-12">
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-64 h-64 rounded-full border-4 border-dashed border-orange-500/50"
            />
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-48 h-48 rounded-full bg-orange-500/20 animate-pulse flex items-center justify-center">
                  <Users size={64} className="text-orange-500" />
               </div>
            </div>
          </div>
          <div className="text-center">
            <h3 className="text-4xl font-black text-white italic mb-2">SEARCHING FOR OPPONENT...</h3>
            <p className="text-white/40 font-mono">ESTIMATED TIME: 0:15</p>
          </div>
          <button 
            onClick={() => setMode("lobby")}
            className="px-12 py-4 rounded-xl bg-red-500/20 text-red-500 font-bold border border-red-500/20 hover:bg-red-500/30 transition-colors"
          >
            CANCEL
          </button>
        </div>
      )}

      {mode === "playing" && (
        <div className="flex-1 flex items-center justify-center">
           <div className="text-white text-4xl font-black italic animate-bounce">MATCH STARTING!</div>
        </div>
      )}
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-white/5 p-4 rounded-2xl text-center">
    <div className="text-xs text-white/40 font-bold">{label}</div>
    <div className="text-xl font-black text-white">{value}</div>
  </div>
);

const MatchOption: React.FC<{ title: string; desc: string; icon: React.ReactNode; onClick: () => void; primary?: boolean }> = ({
  title, desc, icon, onClick, primary
}) => (
  <motion.button
    whileHover={{ x: 10 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`p-8 rounded-3xl flex items-center gap-8 text-left transition-all ${
      primary ? "bg-orange-500 text-white shadow-xl shadow-orange-500/20" : COLORS.glass + " text-white"
    }`}
  >
    <div className={`p-6 rounded-2xl ${primary ? "bg-white/20" : "bg-orange-500/20 text-orange-500"}`}>
      {icon}
    </div>
    <div>
      <div className="text-3xl font-black italic">{title}</div>
      <div className={`font-bold ${primary ? "text-white/80" : "text-white/40"}`}>{desc}</div>
    </div>
    <Play size={32} className="ml-auto opacity-40" />
  </motion.button>
);
