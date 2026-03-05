import React from "react";
import { motion } from "motion/react";
import { Play, Users, ShoppingBag, Calendar, Trophy, Settings as SettingsIcon, Volume2, User } from "lucide-react";
import { GameState } from "../types";
import { COLORS } from "../constants";

interface MainMenuProps {
  onStateChange: (state: GameState) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onStateChange }) => {
  return (
    <div className={`fixed inset-0 bg-gradient-to-br ${COLORS.bg} flex p-12 overflow-hidden`}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-[120px] animate-pulse" />
      </div>

      {/* Left Side: Character Preview */}
      <div className="relative w-1/2 flex items-center justify-center">
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative"
        >
          {/* Character Shadow */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-48 h-8 bg-black/40 rounded-full blur-xl" />
          {/* Character Placeholder */}
          <div className="relative w-64 h-96 bg-gradient-to-t from-orange-600 to-orange-400 rounded-3xl border-4 border-white/20 shadow-2xl flex items-center justify-center overflow-hidden">
             <img src="https://picsum.photos/seed/hero/400/600" alt="Hero" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
             <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
             <div className="absolute bottom-4 left-4 text-white font-black italic text-2xl">SHADOW_WARRIOR</div>
          </div>
        </motion.div>
      </div>

      {/* Right Side: Menu Content */}
      <div className="w-1/2 flex flex-col justify-between items-end relative z-10">
        {/* Top Right: Settings & Sound */}
        <div className="flex gap-4">
          <button className={`p-4 rounded-2xl ${COLORS.glass} text-white hover:bg-white/10 transition-colors`}>
            <Volume2 size={28} />
          </button>
          <button 
            onClick={() => onStateChange(GameState.SETTINGS)}
            className={`p-4 rounded-2xl ${COLORS.glass} text-white hover:bg-white/10 transition-colors`}
          >
            <SettingsIcon size={28} />
          </button>
        </div>

        {/* Center-Right: Vertical Buttons */}
        <div className="flex flex-col gap-4 w-full max-w-sm">
          <MenuButton icon={<Play size={28} />} label="PLAY" onClick={() => onStateChange(GameState.PLAYING)} primary />
          <MenuButton icon={<Users size={28} />} label="MULTIPLAYER" onClick={() => onStateChange(GameState.MULTIPLAYER)} />
          <MenuButton icon={<ShoppingBag size={28} />} label="SHOP" onClick={() => onStateChange(GameState.SHOP)} />
          <MenuButton icon={<Calendar size={28} />} label="EVENTS" onClick={() => onStateChange(GameState.EVENTS)} />
          <MenuButton icon={<Trophy size={28} />} label="LEADERBOARD" onClick={() => {}} />
        </div>

        {/* Bottom Left (Absolute positioned relative to container) */}
        <div className="absolute bottom-0 left-[-100%] w-full flex justify-start">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`p-5 rounded-3xl ${COLORS.glass} flex items-center gap-4 text-white border border-white/10`}
          >
            <div className="w-14 h-14 bg-yellow-500 rounded-2xl flex items-center justify-center text-3xl shadow-lg shadow-yellow-500/20">
              🎁
            </div>
            <div className="text-left">
              <div className="text-xs opacity-60 font-bold tracking-widest">DAILY REWARD</div>
              <div className="font-black text-xl italic">CLAIM CHEST</div>
            </div>
          </motion.button>
        </div>

        {/* Version Text */}
        <div className="text-white/20 text-xs font-mono tracking-widest">BUILD 2026.03.SSL-PRO</div>
      </div>
    </div>
  );
};

const MenuButton: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; primary?: boolean }> = ({
  icon,
  label,
  onClick,
  primary,
}) => (
  <motion.button
    whileHover={{ scale: 1.02, x: 10 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`flex items-center gap-4 p-4 rounded-xl font-bold text-lg transition-colors ${
      primary ? COLORS.primary + " text-white shadow-lg shadow-orange-500/20" : COLORS.glass + " text-white"
    }`}
  >
    {icon}
    {label}
  </motion.button>
);
