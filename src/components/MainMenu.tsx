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
    <div className={`fixed inset-0 bg-gradient-to-br ${COLORS.bg} flex flex-col items-center justify-between p-8 overflow-hidden`}>
      {/* Top Bar */}
      <div className="w-full flex justify-end gap-4">
        <button 
          onClick={() => onStateChange(GameState.SETTINGS)}
          className={`p-3 rounded-full ${COLORS.glass} text-white`}
        >
          <SettingsIcon size={24} />
        </button>
        <button className={`p-3 rounded-full ${COLORS.glass} text-white`}>
          <Volume2 size={24} />
        </button>
        <button className={`p-3 rounded-full ${COLORS.glass} text-white`}>
          <User size={24} />
        </button>
      </div>

      {/* Logo */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center"
      >
        <h1 className="text-6xl font-black text-white tracking-tighter italic drop-shadow-[0_0_15px_rgba(255,136,0,0.5)]">
          SHADOW STREET<br />
          <span className="text-orange-500">LEGENDS</span>
        </h1>
      </motion.div>

      {/* Menu Buttons */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <MenuButton icon={<Play size={24} />} label="PLAY" onClick={() => onStateChange(GameState.PLAYING)} primary />
        <MenuButton icon={<Users size={24} />} label="MULTIPLAYER" onClick={() => onStateChange(GameState.MULTIPLAYER)} />
        <MenuButton icon={<ShoppingBag size={24} />} label="SHOP" onClick={() => onStateChange(GameState.SHOP)} />
        <MenuButton icon={<Calendar size={24} />} label="EVENTS" onClick={() => onStateChange(GameState.EVENTS)} />
        <MenuButton icon={<Trophy size={24} />} label="LEADERBOARD" onClick={() => {}} />
      </div>

      {/* Bottom Bar */}
      <div className="w-full flex justify-between items-end">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`p-4 rounded-2xl ${COLORS.glass} flex items-center gap-3 text-white`}
        >
          <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
            🎁
          </div>
          <div className="text-left">
            <div className="text-xs opacity-60">DAILY REWARD</div>
            <div className="font-bold">CLAIM NOW</div>
          </div>
        </motion.button>
        <div className="text-white/20 text-xs font-mono">v1.0.4-alpha</div>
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
