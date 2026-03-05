import { Vector2D, EntityState, EntityStats } from "../types";
import { GAME_CONFIG } from "../constants";

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export abstract class Entity {
  pos: Vector2D;
  vel: Vector2D;
  size: Vector2D;
  state: EntityState = EntityState.IDLE;
  stats: EntityStats;
  facing: number = 1;
  id: string;
  isHurt: boolean = false;
  hurtTimer: number = 0;

  constructor(id: string, x: number, y: number, width: number, height: number, stats: EntityStats) {
    this.id = id;
    this.pos = { x, y };
    this.vel = { x: 0, y: 0 };
    this.size = { x: width, y: height };
    this.stats = stats;
  }

  update() {
    this.vel.y += GAME_CONFIG.GRAVITY;
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;

    if (this.pos.y + this.size.y > GAME_CONFIG.CANVAS_HEIGHT - 100) {
      this.pos.y = GAME_CONFIG.CANVAS_HEIGHT - 100 - this.size.y;
      this.vel.y = 0;
    }

    this.vel.x *= GAME_CONFIG.FRICTION;

    if (this.isHurt) {
      this.hurtTimer--;
      if (this.hurtTimer <= 0) this.isHurt = false;
    }
  }

  takeDamage(amount: number) {
    this.stats.hp -= amount;
    this.isHurt = true;
    this.hurtTimer = 10;
    if (this.stats.hp <= 0) {
      this.stats.hp = 0;
      this.state = EntityState.DEAD;
    }
  }

  abstract draw(ctx: CanvasRenderingContext2D): void;
}

export class Player extends Entity {
  combo: number = 0;
  lastAttackTime: number = 0;
  isDashing: boolean = false;
  dashTimer: number = 0;
  airComboCount: number = 0;

  update() {
    super.update();
    if (this.isDashing) {
      this.dashTimer--;
      this.vel.x = this.facing * GAME_CONFIG.DASH_FORCE;
      this.vel.y = 0;
      if (this.dashTimer <= 0) this.isDashing = false;
    }
    
    // Reset air combo on ground
    if (this.pos.y + this.size.y >= GAME_CONFIG.CANVAS_HEIGHT - 100) {
      this.airComboCount = 0;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    
    // Motion blur for dash
    if (this.isDashing) {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = "#ff8800";
      ctx.fillRect(this.pos.x - this.facing * 20, this.pos.y, this.size.x, this.size.y);
      ctx.fillRect(this.pos.x - this.facing * 40, this.pos.y, this.size.x, this.size.y);
      ctx.globalAlpha = 1.0;
    }

    ctx.translate(this.pos.x + this.size.x / 2, this.pos.y + this.size.y / 2);
    ctx.scale(this.facing, 1);
    
    // Draw body with hurt flash
    ctx.fillStyle = this.isHurt ? "white" : "#ff8800";
    ctx.fillRect(-this.size.x / 2, -this.size.y / 2, this.size.x, this.size.y);
    
    // Eyes
    ctx.fillStyle = "white";
    ctx.fillRect(5, -15, 10, 5);

    // Attack visualization
    if (this.state === EntityState.ATTACKING_LIGHT) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      ctx.beginPath();
      ctx.arc(this.size.x / 2 + 20, 0, 40, -Math.PI/2, Math.PI/2);
      ctx.fill();
    }

    ctx.restore();
  }

  dash() {
    if (!this.isDashing) {
      this.isDashing = true;
      this.dashTimer = 15;
      this.state = EntityState.DASHING;
    }
  }

  attack(type: "light" | "heavy" | "special") {
    const now = Date.now();
    
    // Dash cancel logic
    if (this.isDashing) this.isDashing = false;

    if (this.pos.y + this.size.y < GAME_CONFIG.CANVAS_HEIGHT - 100) {
      this.airComboCount++;
      this.vel.y = -2; // Slight lift on air combo
    }

    this.state = EntityState.ATTACKING_LIGHT;
    setTimeout(() => {
      if (this.state === EntityState.ATTACKING_LIGHT) this.state = EntityState.IDLE;
    }, 200);
    this.lastAttackTime = now;
  }
}

export class Enemy extends Entity {
  aiTimer: number = 0;
  targetX: number = 0;
  phase: number = 1;
  isBoss: boolean = false;

  update() {
    super.update();
    
    if (this.state === EntityState.DEAD) return;

    // Multi-phase boss logic
    if (this.isBoss) {
      if (this.stats.hp < this.stats.maxHp * 0.5 && this.phase === 1) {
        this.phase = 2;
        this.stats.speed *= 1.5;
        this.stats.strength *= 1.2;
      }
    }

    this.aiTimer--;
    if (this.aiTimer <= 0) {
      this.aiTimer = 60 + Math.random() * 120;
      this.targetX = this.pos.x + (Math.random() - 0.5) * 400;
      
      // Random jump
      if (Math.random() > 0.8 && this.pos.y + this.size.y >= GAME_CONFIG.CANVAS_HEIGHT - 100) {
        this.vel.y = GAME_CONFIG.JUMP_FORCE * 0.8;
      }
    }

    if (Math.abs(this.pos.x - this.targetX) > 10) {
      this.vel.x = (this.targetX > this.pos.x ? 1 : -1) * this.stats.speed;
      this.facing = this.targetX > this.pos.x ? 1 : -1;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.state === EntityState.DEAD) {
      ctx.globalAlpha = 0.3;
    }
    
    ctx.save();
    
    // Boss aura
    if (this.isBoss && this.phase === 2) {
      ctx.shadowBlur = 20;
      ctx.shadowColor = "red";
    }

    ctx.fillStyle = this.isHurt ? "white" : (this.isBoss ? "#991b1b" : "#ff4444");
    ctx.fillRect(this.pos.x, this.pos.y, this.size.x, this.size.y);
    
    // HP Bar above head
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(this.pos.x, this.pos.y - 15, this.size.x, 6);
    ctx.fillStyle = "red";
    ctx.fillRect(this.pos.x, this.pos.y - 15, this.size.x * (this.stats.hp / this.stats.maxHp), 6);

    ctx.restore();
  }
}
