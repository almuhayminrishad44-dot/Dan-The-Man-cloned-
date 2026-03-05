import React, { useState } from "react";
import { motion } from "motion/react";
import { ShoppingBag, Zap, Shield, Sword, X, Coins, Gem } from "lucide-react";
import { COLORS } from "../constants";

interface ShopProps {
  onClose: () => void;
}

const ITEMS = [
  { id: 1, name: "Shadow Blade", category: "Weapons", price: 500, currency: "coins", stats: "+10 STR", icon: <Sword /> },
  { id: 2, name: "Neon Suit", category: "Skins", price: 1500, currency: "coins", stats: "+5 DEF", icon: <Shield /> },
  { id: 3, name: "Electric Surge", category: "Abilities", price: 50, currency: "gems", stats: "Special Move", icon: <Zap /> },
  { id: 4, name: "Titan Shield", category: "Weapons", price: 1200, currency: "coins", stats: "+15 DEF", icon: <Shield /> },
  { id: 5, name: "Ghost Dash", category: "Abilities", price: 30, currency: "gems", stats: "Invincible Dash", icon: <Zap /> },
];

export const Shop: React.FC<ShopProps> = ({ onClose }) => {
  const [category, setCategory] = useState("All");

  const filteredItems = category === "All" ? ITEMS : ITEMS.filter(i => i.category === category);

  return (
    <div className={`fixed inset-0 bg-gradient-to-br ${COLORS.bg} flex flex-col p-12 z-50`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-6">
          <div className="p-4 rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-500/20">
            <ShoppingBag size={32} />
          </div>
          <h2 className="text-5xl font-black text-white italic tracking-tighter">LEGENDARY SHOP</h2>
        </div>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3 text-yellow-400 font-black text-2xl italic drop-shadow-lg">
            <Coins size={28} /> 12,450
          </div>
          <div className="flex items-center gap-3 text-green-400 font-black text-2xl italic drop-shadow-lg">
            <Gem size={28} /> 120
          </div>
          <button onClick={onClose} className={`p-3 rounded-full ${COLORS.glass} text-white hover:bg-white/10 transition-colors`}>
            <X size={32} />
          </button>
        </div>
      </div>

      <div className="flex gap-12 flex-1 overflow-hidden">
        {/* Left Panel: Categories */}
        <div className="w-80 flex flex-col gap-3">
          {["All", "Weapons", "Skins", "Abilities", "Boosters"].map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`p-6 rounded-2xl text-left font-black italic text-xl transition-all border-2 ${
                category === cat 
                  ? "bg-orange-500 border-orange-500 text-white shadow-xl shadow-orange-500/20 translate-x-4" 
                  : "border-white/5 text-white/40 hover:text-white hover:border-white/10"
              }`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Right Panel: Item Grid */}
        <div className="flex-1 grid grid-cols-3 gap-6 overflow-y-auto pr-6 custom-scrollbar">
          {filteredItems.map(item => (
            <motion.div
              key={item.id}
              whileHover={{ y: -8, scale: 1.02 }}
              className={`p-8 rounded-3xl ${COLORS.glass} flex flex-col items-center gap-6 border border-white/5 relative group overflow-hidden`}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-32 h-32 rounded-3xl bg-white/5 flex items-center justify-center text-orange-500 relative">
                <motion.div
                  animate={{ rotateY: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                >
                  {React.cloneElement(item.icon as React.ReactElement, { size: 64 })}
                </motion.div>
              </div>
              <div className="text-center relative">
                <div className="font-black text-white text-2xl italic">{item.name}</div>
                <div className="text-orange-500 text-sm font-black tracking-widest mt-1">{item.stats}</div>
              </div>
              <button className={`w-full py-4 rounded-2xl font-black italic text-lg flex items-center justify-center gap-3 transition-transform active:scale-95 ${
                item.currency === "coins" ? "bg-yellow-500 text-black shadow-lg shadow-yellow-500/20" : "bg-green-500 text-black shadow-lg shadow-green-500/20"
              }`}>
                {item.currency === "coins" ? <Coins size={24} /> : <Gem size={24} />}
                {item.price}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
