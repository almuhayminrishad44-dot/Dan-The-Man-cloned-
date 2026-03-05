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
    <div className={`fixed inset-0 bg-gradient-to-br ${COLORS.bg} flex flex-col p-8 z-50`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <ShoppingBag className="text-orange-500" size={32} />
          <h2 className="text-4xl font-black text-white italic tracking-tighter">LEGENDARY SHOP</h2>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-xl">
            <Coins size={20} /> 12,450
          </div>
          <div className="flex items-center gap-2 text-green-400 font-bold text-xl">
            <Gem size={20} /> 120
          </div>
          <button onClick={onClose} className={`p-2 rounded-full ${COLORS.glass} text-white hover:bg-white/10 transition-colors`}>
            <X size={24} />
          </button>
        </div>
      </div>

      <div className="flex gap-8 flex-1 overflow-hidden">
        {/* Left Panel: Categories */}
        <div className="w-64 flex flex-col gap-2">
          {["All", "Weapons", "Skins", "Abilities", "Boosters"].map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`p-4 rounded-xl text-left font-bold transition-all ${
                category === cat 
                  ? "bg-orange-500 text-white shadow-lg" 
                  : "text-white/60 hover:text-white"
              }`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Right Panel: Item Grid */}
        <div className="flex-1 grid grid-cols-3 gap-4 overflow-y-auto pr-4 custom-scrollbar">
          {filteredItems.map(item => (
            <motion.div
              key={item.id}
              whileHover={{ y: -5 }}
              className={`p-6 rounded-2xl ${COLORS.glass} flex flex-col items-center gap-4 border border-white/5 relative group`}
            >
              <div className="w-24 h-24 rounded-2xl bg-white/5 flex items-center justify-center text-orange-500">
                {React.cloneElement(item.icon as React.ReactElement, { size: 48 })}
              </div>
              <div className="text-center">
                <div className="font-bold text-white text-xl">{item.name}</div>
                <div className="text-orange-500 text-sm font-bold">{item.stats}</div>
              </div>
              <button className={`w-full py-3 rounded-xl font-black flex items-center justify-center gap-2 transition-transform active:scale-95 ${
                item.currency === "coins" ? "bg-yellow-500 text-black shadow-lg" : "bg-green-500 text-black shadow-lg"
              }`}>
                {item.currency === "coins" ? <Coins size={18} /> : <Gem size={18} />}
                {item.price}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
