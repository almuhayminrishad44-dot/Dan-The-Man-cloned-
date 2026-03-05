import React from "react";
import { motion } from "motion/react";
import { Calendar, Trophy, Zap, Clock, X, ChevronRight } from "lucide-react";
import { COLORS } from "../constants";

interface EventsProps {
  onClose: () => void;
}

const EVENTS = [
  { id: 1, title: "DOUBLE XP WEEKEND", desc: "Earn 2x XP on all game modes", time: "2d 14h", type: "boost", icon: <Zap /> },
  { id: 2, title: "BOSS RAID: TITAN", desc: "Join forces to defeat the Iron Titan", time: "5d 02h", type: "raid", icon: <Trophy /> },
  { id: 3, title: "SHADOW TOURNAMENT", desc: "Compete for exclusive neon skins", time: "12h 45m", type: "tournament", icon: <Trophy /> },
];

export const Events: React.FC<EventsProps> = ({ onClose }) => {
  return (
    <div className={`fixed inset-0 bg-gradient-to-br ${COLORS.bg} flex flex-col p-8 z-50`}>
      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-4">
          <Calendar className="text-orange-500" size={32} />
          <h2 className="text-4xl font-black text-white italic">SPECIAL EVENTS</h2>
        </div>
        <button onClick={onClose} className={`p-2 rounded-full ${COLORS.glass} text-white`}>
          <X size={24} />
        </button>
      </div>

      <div className="flex flex-col gap-6 flex-1 overflow-y-auto pr-4">
        {EVENTS.map(event => (
          <motion.div
            key={event.id}
            whileHover={{ x: 10 }}
            className={`p-8 rounded-3xl ${COLORS.glass} flex items-center gap-8 border border-white/5`}
          >
            <div className={`p-6 rounded-2xl ${
              event.type === "boost" ? "bg-blue-500" : event.type === "raid" ? "bg-red-500" : "bg-orange-500"
            } text-white`}>
              {React.cloneElement(event.icon as React.ReactElement, { size: 32 })}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-2xl font-black text-white italic">{event.title}</h3>
                <div className="px-3 py-1 rounded-full bg-white/10 text-white/60 text-xs font-bold flex items-center gap-1">
                  <Clock size={12} /> {event.time}
                </div>
              </div>
              <p className="text-white/40 font-bold">{event.desc}</p>
            </div>
            <button className={`px-8 py-4 rounded-xl font-bold flex items-center gap-2 ${COLORS.primary} text-white shadow-lg shadow-orange-500/20`}>
              ENTER <ChevronRight size={18} />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
