import React, { useEffect, useRef, useState } from "react";
import { GAME_CONFIG, COLORS } from "../constants";
import { Player, Enemy, Particle } from "../game/Entities";
import { EntityState } from "../types";
import { motion, AnimatePresence } from "motion/react";

export const GameEngine: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [player] = useState(() => new Player("player1", 100, 100, 60, 100, {
    hp: 100, maxHp: 100, energy: 0, maxEnergy: 100, strength: 10, speed: 5, defense: 5, energyRegen: 1
  }));
  const [enemies] = useState(() => [
    new Enemy("enemy1", 800, 100, 60, 100, {
      hp: 50, maxHp: 50, energy: 0, maxEnergy: 100, strength: 5, speed: 3, defense: 2, energyRegen: 0
    }),
    new Enemy("enemy2", 1200, 100, 60, 100, {
      hp: 50, maxHp: 50, energy: 0, maxEnergy: 100, strength: 5, speed: 3, defense: 2, energyRegen: 0
    })
  ]);

  const [combo, setCombo] = useState(0);
  const [shake, setShake] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [levelClear, setLevelClear] = useState(false);
  const particles = useRef<Particle[]>([]);
  const keys = useRef<Set<string>>(new Set());

  const createParticles = (x: number, y: number, color: string, count: number) => {
    for (let i = 0; i < count; i++) {
      particles.current.push({
        x, y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color
      });
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keys.current.add(e.code);
    const handleKeyUp = (e: KeyboardEvent) => keys.current.delete(e.code);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    let animationFrameId: number;

    const loop = () => {
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;

      // Update Player
      if (keys.current.has("ArrowLeft")) {
        player.vel.x = -player.stats.speed;
        player.facing = -1;
        player.state = EntityState.RUNNING;
      } else if (keys.current.has("ArrowRight")) {
        player.vel.x = player.stats.speed;
        player.facing = 1;
        player.state = EntityState.RUNNING;
      } else {
        player.state = EntityState.IDLE;
      }

      if (keys.current.has("KeyX")) {
        player.dash();
      }

      if (keys.current.has("Space") && player.vel.y === 0) {
        player.vel.y = GAME_CONFIG.JUMP_FORCE;
        player.state = EntityState.JUMPING;
        createParticles(player.pos.x + player.size.x / 2, player.pos.y + player.size.y, "white", 5);
      }

      player.update();
      if (player.stats.hp <= 0) setGameOver(true);

      let allDead = true;
      enemies.forEach(e => {
        e.update();
        if (e.state !== EntityState.DEAD) allDead = false;
        // Simple collision for attack
        if (player.state === EntityState.ATTACKING_LIGHT && e.state !== EntityState.DEAD) {
          const hitBox = {
            x: player.facing === 1 ? player.pos.x + player.size.x : player.pos.x - 40,
            y: player.pos.y,
            w: 40, h: player.size.y
          };
          if (hitBox.x < e.pos.x + e.size.x && hitBox.x + hitBox.w > e.pos.x &&
              hitBox.y < e.pos.y + e.size.y && hitBox.y + hitBox.h > e.pos.y) {
            if (!e.isHurt) {
              e.takeDamage(10);
              setCombo(c => c + 1);
              setShake(5);
              createParticles(e.pos.x + e.size.x / 2, e.pos.y + e.size.y / 2, "red", 10);
            }
          }
        }
      });

      if (allDead && enemies.length > 0) setLevelClear(true);

      // Update Particles
      particles.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
      });
      particles.current = particles.current.filter(p => p.life > 0);

      // Draw
      ctx.save();
      if (shake > 0) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        setShake(s => Math.max(0, s - 0.5));
      }

      ctx.clearRect(0, 0, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);
      
      // Parallax Background (3 Layers)
      const time = Date.now() * 0.001;
      
      // Layer 1: Far Clouds
      ctx.fillStyle = "#1e1b4b";
      ctx.fillRect(0, 0, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      for(let i=0; i<5; i++) {
        ctx.beginPath();
        ctx.arc(((i*300 + time*20) % (GAME_CONFIG.CANVAS_WIDTH + 200)) - 100, 150 + Math.sin(i)*50, 100, 0, Math.PI*2);
        ctx.fill();
      }

      // Layer 2: City Silhouette
      ctx.fillStyle = "#312e81";
      for(let i=0; i<10; i++) {
        const x = ((i*150 + time*50) % (GAME_CONFIG.CANVAS_WIDTH + 150)) - 150;
        ctx.fillRect(x, GAME_CONFIG.CANVAS_HEIGHT - 300, 100, 200);
      }

      // Layer 3: Near Structures
      ctx.fillStyle = "#4338ca";
      for(let i=0; i<8; i++) {
        const x = ((i*250 + time*100) % (GAME_CONFIG.CANVAS_WIDTH + 250)) - 250;
        ctx.fillRect(x, GAME_CONFIG.CANVAS_HEIGHT - 200, 150, 100);
      }

      // Floor
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, GAME_CONFIG.CANVAS_HEIGHT - 100, GAME_CONFIG.CANVAS_WIDTH, 100);

      player.draw(ctx);
      enemies.forEach(e => e.draw(ctx));

      // Draw Particles
      particles.current.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
      });
      ctx.globalAlpha = 1.0;

      ctx.restore();

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, [player, enemies, shake]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black overflow-hidden">
      <canvas
        ref={canvasRef}
        width={GAME_CONFIG.CANVAS_WIDTH}
        height={GAME_CONFIG.CANVAS_HEIGHT}
        className="max-w-full max-h-full object-contain shadow-2xl"
      />
      
      {/* Combo Counter */}
      <AnimatePresence>
        {combo > 0 && (
          <motion.div
            key={combo}
            initial={{ scale: 2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-1/4 right-20 text-orange-500 italic font-black text-6xl drop-shadow-lg"
          >
            {combo} HIT COMBO!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Controls Overlay (Landscape Optimized) */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-end p-12">
        <div className="flex justify-between items-end w-full">
          {/* Left: Large Joystick */}
          <div className="w-64 h-64 rounded-full bg-white/5 backdrop-blur-md border-4 border-white/10 pointer-events-auto flex items-center justify-center relative shadow-2xl">
             <div className="w-32 h-32 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-xl border-4 border-white/20 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white/20" />
             </div>
             {/* Directional Indicators */}
             <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/20 font-black">▲</div>
             <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/20 font-black">▼</div>
             <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 font-black">◀</div>
             <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 font-black">▶</div>
          </div>

          {/* Right: Action Buttons Group */}
          <div className="flex flex-col gap-6 items-end pointer-events-auto">
             {/* Top Row: Special */}
             <div className="flex gap-4 mr-12">
                <ActionButton label="ULTIMATE" color="bg-purple-600" size="w-24 h-24" glow />
                <ActionButton label="DASH" color="bg-blue-500" size="w-20 h-20" onClick={() => player.dash()} />
             </div>
             {/* Main Row: Attack & Jump */}
             <div className="flex gap-6 items-center">
                <ActionButton label="KICK" color="bg-red-500" size="w-24 h-24" />
                <ActionButton label="PUNCH" color="bg-orange-500" size="w-32 h-32" onClick={() => player.attack("light")} />
                <ActionButton label="JUMP" color="bg-green-500" size="w-28 h-28" onClick={() => {
                   if (player.vel.y === 0) player.vel.y = GAME_CONFIG.JUMP_FORCE;
                }} />
             </div>
          </div>
        </div>
      </div>

      {/* HUD */}
      <div className="absolute top-0 left-0 p-8 w-full flex justify-between pointer-events-none">
        {/* Player Stats (Top Left) */}
        <div className="flex flex-col gap-2">
           <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-orange-500 border-4 border-white/20 overflow-hidden shadow-xl">
                 <img src="https://picsum.photos/seed/warrior/100/100" alt="Avatar" referrerPolicy="no-referrer" />
              </div>
              <div className="flex flex-col gap-1">
                 <div className="flex items-center gap-2">
                    <span className="bg-orange-500 text-white text-[10px] font-black px-2 py-0.5 rounded">LVL 42</span>
                    <div className="text-white font-black text-2xl italic tracking-tight">SHADOW_WARRIOR</div>
                 </div>
                 <div className="w-80 h-8 bg-black/40 rounded-lg overflow-hidden border border-white/10 p-1">
                    <div className="h-full bg-red-600 rounded-sm transition-all duration-300 shadow-[0_0_10px_rgba(220,38,38,0.5)]" style={{ width: `${player.stats.hp}%` }} />
                 </div>
                 <div className="w-64 h-4 bg-black/40 rounded-lg overflow-hidden border border-white/10 p-0.5">
                    <div className="h-full bg-blue-500 rounded-sm transition-all duration-300 shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ width: `${player.stats.energy}%` }} />
                 </div>
              </div>
           </div>
        </div>

        {/* Timer (Top Center) */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2">
           <div className={`px-8 py-3 rounded-2xl ${COLORS.glass} text-white font-mono text-3xl font-black border border-white/10`}>
              02:45
           </div>
        </div>
        
        {/* Enemy Stats (Top Right) */}
        <div className="flex flex-col items-end gap-2">
           <div className="flex items-center gap-4 flex-row-reverse">
              <div className="w-16 h-16 rounded-2xl bg-red-600 border-4 border-white/20 overflow-hidden shadow-xl">
                 <img src="https://picsum.photos/seed/boss/100/100" alt="Boss" referrerPolicy="no-referrer" />
              </div>
              <div className="flex flex-col items-end gap-1">
                 <div className="text-white font-black text-xl italic tracking-tight">IRON_TITAN</div>
                 <div className="w-64 h-6 bg-black/40 rounded-lg overflow-hidden border border-white/10 p-1">
                    <div className="h-full bg-red-600 rounded-sm transition-all duration-300" style={{ width: `${enemies[0]?.stats.hp || 0}%` }} />
                 </div>
              </div>
           </div>
           <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-2 text-yellow-400 font-black text-2xl italic drop-shadow-lg">
                 <span>🪙</span> 12,450
              </div>
              <div className="flex items-center gap-2 text-green-400 font-black text-2xl italic drop-shadow-lg">
                 <span>💎</span> 120
              </div>
           </div>
        </div>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50"
          >
            <h2 className="text-8xl font-black text-red-600 italic mb-8">WASTED</h2>
            <button 
              onClick={() => window.location.reload()}
              className={`px-12 py-4 rounded-xl font-bold ${COLORS.primary} text-white`}
            >
              RETRY
            </button>
          </motion.div>
        )}

        {levelClear && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-orange-500/20 backdrop-blur-sm flex flex-col items-center justify-center z-50"
          >
            <h2 className="text-8xl font-black text-white italic mb-4">LEVEL CLEAR</h2>
            <div className="text-yellow-400 text-2xl font-bold mb-8">+500 COINS</div>
            <button 
              onClick={() => window.location.reload()}
              className={`px-12 py-4 rounded-xl font-bold bg-white text-orange-500`}
            >
              NEXT LEVEL
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ActionButton: React.FC<{ label: string; color: string; size?: string; glow?: boolean; onClick?: () => void }> = ({ 
  label, color, size = "w-20 h-20", glow, onClick 
}) => (
  <button
    onMouseDown={onClick}
    className={`${color} ${size} rounded-full flex items-center justify-center text-white font-black text-[10px] italic shadow-2xl active:scale-90 transition-all border-4 border-white/20 ${
      glow ? "animate-pulse shadow-[0_0_20px_rgba(147,51,234,0.5)]" : ""
    }`}
  >
    {label}
  </button>
);
