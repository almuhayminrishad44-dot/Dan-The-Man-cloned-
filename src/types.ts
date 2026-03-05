export enum GameState {
  MENU,
  PLAYING,
  SHOP,
  SKILLS,
  MULTIPLAYER,
  SETTINGS,
  EVENTS,
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface EntityStats {
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  strength: number;
  speed: number;
  defense: number;
  energyRegen: number;
}

export enum EntityState {
  IDLE,
  RUNNING,
  JUMPING,
  FALLING,
  DASHING,
  ATTACKING_LIGHT,
  ATTACKING_HEAVY,
  ATTACKING_SPECIAL,
  HURT,
  DEAD,
}

export interface UserProfile {
  id: string;
  username: string;
  xp: number;
  level: number;
  coins: number;
  gems: number;
  stats: EntityStats;
}
