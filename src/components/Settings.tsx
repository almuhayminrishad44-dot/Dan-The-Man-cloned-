import React from "react";
import { motion } from "motion/react";
import { Settings as SettingsIcon, X, Volume2, Monitor, Layout, Globe, Bell } from "lucide-react";
import { COLORS } from "../constants";

interface SettingsProps {
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  return (
    <div className={`fixed inset-0 bg-gradient-to-br ${COLORS.bg} flex flex-col p-8 z-50`}>
      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-4">
          <SettingsIcon className="text-orange-500" size={32} />
          <h2 className="text-4xl font-black text-white italic">SETTINGS</h2>
        </div>
        <button onClick={onClose} className={`p-2 rounded-full ${COLORS.glass} text-white`}>
          <X size={24} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-12 flex-1">
        <div className="flex flex-col gap-8">
           <SettingSection title="AUDIO" icon={<Volume2 />}>
              <Slider label="MUSIC VOLUME" value={80} />
              <Slider label="SFX VOLUME" value={100} />
              <Toggle label="VIBRATION" enabled />
           </SettingSection>

           <SettingSection title="GRAPHICS" icon={<Monitor />}>
              <div className="flex gap-4">
                 {["LOW", "MEDIUM", "HIGH", "ULTRA"].map(q => (
                    <button key={q} className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${
                       q === "HIGH" ? "bg-orange-500 border-orange-500 text-white" : "border-white/10 text-white/40 hover:border-white/20"
                    }`}>
                       {q}
                    </button>
                 ))}
              </div>
           </SettingSection>
        </div>

        <div className="flex flex-col gap-8">
           <SettingSection title="CONTROLS" icon={<Layout />}>
              <button className={`w-full p-4 rounded-xl ${COLORS.glass} text-white font-bold flex items-center justify-between`}>
                 CUSTOMIZE LAYOUT <Layout size={20} />
              </button>
              <Slider label="JOYSTICK SENSITIVITY" value={65} />
           </SettingSection>

           <SettingSection title="ACCOUNT" icon={<Globe />}>
              <div className="flex flex-col gap-4">
                 <button className="w-full p-4 rounded-xl bg-blue-600 text-white font-bold">LINK GOOGLE PLAY</button>
                 <button className="w-full p-4 rounded-xl bg-red-600/20 text-red-500 font-bold border border-red-500/20">LOGOUT</button>
              </div>
           </SettingSection>
        </div>
      </div>
    </div>
  );
};

const SettingSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
  <div className="flex flex-col gap-4">
    <div className="flex items-center gap-3 text-white/40 font-black italic text-xl">
       {icon} {title}
    </div>
    <div className={`p-6 rounded-3xl ${COLORS.glass} flex flex-col gap-6 border border-white/5`}>
       {children}
    </div>
  </div>
);

const Slider: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="flex flex-col gap-2">
     <div className="flex justify-between text-xs font-bold text-white/60">
        <span>{label}</span>
        <span>{value}%</span>
     </div>
     <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-orange-500" style={{ width: `${value}%` }} />
     </div>
  </div>
);

const Toggle: React.FC<{ label: string; enabled: boolean }> = ({ label, enabled }) => (
  <div className="flex justify-between items-center">
     <span className="text-sm font-bold text-white/80">{label}</span>
     <button className={`w-14 h-8 rounded-full p-1 transition-colors ${enabled ? "bg-orange-500" : "bg-white/10"}`}>
        <div className={`w-6 h-6 rounded-full bg-white transition-transform ${enabled ? "translate-x-6" : "translate-x-0"}`} />
     </button>
  </div>
);
