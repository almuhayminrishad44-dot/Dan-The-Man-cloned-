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

      {/* Mobile Controls Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-end p-8">
        <div className="flex justify-between items-end w-full">
          <div className="w-48 h-48 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 pointer-events-auto flex items-center justify-center">
             <div className="w-20 h-20 rounded-full bg-orange-500/50" />
          </div>

          <div className="grid grid-cols-3 gap-4 pointer-events-auto">
            <ActionButton label="DASH" color="bg-blue-500" onClick={() => player.dash()} />
            <ActionButton label="JUMP" color="bg-green-500" onClick={() => {
               if (player.vel.y === 0) player.vel.y = GAME_CONFIG.JUMP_FORCE;
            }} />
            <div />
            <ActionButton label="PUNCH" color="bg-orange-500" onClick={() => player.attack("light")} />
            <ActionButton label="KICK" color="bg-red-500" />
            <ActionButton label="SPECIAL" color="bg-purple-600" />
          </div>
        </div>
      </div>

      {/* HUD */}
      <div className="absolute top-0 left-0 p-8 w-full flex justify-between pointer-events-none">
        <div className="flex flex-col gap-2">
           <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-orange-500 border-4 border-white/20 overflow-hidden">
                 <img src="https://picsum.photos/seed/warrior/100/100" alt="Avatar" referrerPolicy="no-referrer" />
              </div>
              <div className="flex flex-col gap-1">
                 <div className="text-white font-bold text-xl">SHADOW_WARRIOR</div>
                 <div className="w-64 h-6 bg-black/40 rounded-full overflow-hidden border border-white/10">
                    <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${player.stats.hp}%` }} />
                 </div>
                 <div className="w-48 h-4 bg-black/40 rounded-full overflow-hidden border border-white/10">
                    <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${player.stats.energy}%` }} />
                 </div>
              </div>
           </div>
        </div>
        
        <div className="flex gap-6">
           <div className="flex items-center gap-2 text-yellow-400 font-bold text-2xl">
              <span>🪙</span> 12,450
           </div>
           <div className="flex items-center gap-2 text-green-400 font-bold text-2xl">
              <span>💎</span> 120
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
