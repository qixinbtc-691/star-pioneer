export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
}

export enum EnemyType {
  BASIC = 'BASIC',
  FAST = 'FAST',
  HEAVY = 'HEAVY',
}

export enum PowerUpType {
  TRIPLE_SHOT = 'TRIPLE_SHOT',
  SHIELD = 'SHIELD',
}

export interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Player extends Entity {
  speed: number;
  health: number;
  maxHealth: number;
  score: number;
  level: number;
  invincible: boolean;
  invincibleTimer: number;
  shieldActive: boolean;
  tripleShotTimer: number;
}

export interface Enemy extends Entity {
  type: EnemyType;
  speed: number;
  health: number;
  maxHealth: number;
  points: number;
  color: string;
}

export interface Bullet extends Entity {
  speed: number;
  damage: number;
  color: string;
  angle: number;
}

export interface PowerUp extends Entity {
  type: PowerUpType;
  speed: number;
  color: string;
}

export interface Particle extends Entity {
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  icon: string;
}

export interface GameStats {
  score: number;
  level: number;
  enemiesKilled: number;
  powerUpsCollected: number;
  distanceTraveled: number;
}
