import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  GameState, 
  Player, 
  Enemy, 
  Bullet, 
  PowerUp, 
  Particle, 
  EnemyType, 
  PowerUpType,
  Achievement
} from '../types';
import { soundService } from '../services/soundService';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  PLAYER_SIZE, 
  PLAYER_SPEED, 
  PLAYER_MAX_HEALTH,
  INVINCIBILITY_DURATION,
  BULLET_WIDTH,
  BULLET_HEIGHT,
  BULLET_SPEED,
  ENEMY_CONFIGS,
  POWERUP_SIZE,
  POWERUP_SPEED,
  POWERUP_DURATION,
  ACHIEVEMENTS_LIST
} from '../constants';

interface GameEngineProps {
  gameState: GameState;
  onGameOver: (score: number, level: number, achievements: string[]) => void;
  onUpdateStats: (score: number, level: number, health: number, tripleShotTime: number, shieldActive: boolean) => void;
  onAchievementUnlocked: (achievement: Achievement) => void;
  onLevelUp: (level: number) => void;
  isPaused: boolean;
}

const GameEngine: React.FC<GameEngineProps> = ({ 
  gameState, 
  onGameOver, 
  onUpdateStats, 
  onAchievementUnlocked,
  onLevelUp,
  isPaused 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  
  // Game State Refs (to avoid closure issues in loop)
  const playerRef = useRef<Player>({
    x: CANVAS_WIDTH / 2 - PLAYER_SIZE / 2,
    y: CANVAS_HEIGHT - 100,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    speed: PLAYER_SPEED,
    health: PLAYER_MAX_HEALTH,
    maxHealth: PLAYER_MAX_HEALTH,
    score: 0,
    level: 1,
    invincible: false,
    invincibleTimer: 0,
    shieldActive: false,
    tripleShotTimer: 0,
  });

  const enemiesRef = useRef<Enemy[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const starsRef = useRef<{x: number, y: number, size: number, speed: number}[]>([]);
  const keysRef = useRef<Set<string>>(new Set());
  const achievementsRef = useRef<Achievement[]>(ACHIEVEMENTS_LIST.map(a => ({ ...a, unlocked: false })));
  
  // Image Refs
  const imagesRef = useRef<{ [key: string]: HTMLImageElement }>({});
  const [imagesLoaded, setImagesLoaded] = useState(false);

  // Load Images
  useEffect(() => {
    const imageUrls: { [key: string]: string } = {
      player: '/assets/player.png',
      enemy_basic: '/assets/enemy_basic.png',
      enemy_fast: '/assets/enemy_fast.png',
      enemy_heavy: '/assets/enemy_heavy.png',
      powerup_triple: '/assets/powerup_triple.png',
      powerup_shield: '/assets/powerup_shield.png',
    };

    let loadedCount = 0;
    const totalImages = Object.keys(imageUrls).length;

    Object.entries(imageUrls).forEach(([key, url]) => {
      const img = new Image();
      img.src = url;
      img.onload = () => {
        imagesRef.current[key] = img;
        loadedCount++;
        if (loadedCount === totalImages) {
          setImagesLoaded(true);
        }
      };
      img.onerror = () => {
        // Fallback handled in draw
        loadedCount++;
        if (loadedCount === totalImages) {
          setImagesLoaded(true);
        }
      };
    });
  }, []);
  
  const frameCountRef = useRef(0);
  const lastEnemySpawnRef = useRef(0);
  const lastShootFrameRef = useRef(0);
  const enemiesKilledRef = useRef(0);
  const powerUpsCollectedRef = useRef(0);
  const noDamageKillCountRef = useRef(0);

  // Initialize stars
  useEffect(() => {
    const stars = [];
    for (let i = 0; i < 100; i++) {
      stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        size: Math.random() * 2,
        speed: Math.random() * 2 + 1
      });
    }
    starsRef.current = stars;
  }, []);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keysRef.current.add(e.code);
    const handleKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Touch Handling
  const handleTouch = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    if (gameState !== GameState.PLAYING || isPaused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    
    const targetX = (clientX - rect.left) * scaleX - PLAYER_SIZE / 2;
    const targetY = (clientY - rect.top) * scaleY - PLAYER_SIZE / 2;

    // Smooth follow
    playerRef.current.x += (targetX - playerRef.current.x) * 0.2;
    playerRef.current.y += (targetY - playerRef.current.y) * 0.2;
  }, [gameState, isPaused]);

  const unlockAchievement = (id: string) => {
    const achievement = achievementsRef.current.find(a => a.id === id);
    if (achievement && !achievement.unlocked) {
      achievement.unlocked = true;
      onAchievementUnlocked(achievement);
    }
  };

  const createExplosion = (x: number, y: number, color: string, count = 10) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x,
        y,
        width: 2,
        height: 2,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1,
        maxLife: 30 + Math.random() * 30,
        color,
        size: Math.random() * 3 + 1
      });
    }
  };

  const spawnEnemy = () => {
    const level = playerRef.current.level;
    const rand = Math.random();
    let type = EnemyType.BASIC;
    
    if (level >= 3 && rand > 0.8) type = EnemyType.HEAVY;
    else if (level >= 2 && rand > 0.6) type = EnemyType.FAST;

    const config = ENEMY_CONFIGS[type];
    enemiesRef.current.push({
      x: Math.random() * (CANVAS_WIDTH - config.width),
      y: -config.height,
      width: config.width,
      height: config.height,
      type,
      speed: config.speed + (level * 0.2),
      health: config.health,
      maxHealth: config.health,
      points: config.points,
      color: config.color
    });
  };

  const spawnPowerUp = (x: number, y: number) => {
    if (Math.random() > 0.1) return; // 10% chance
    const type = Math.random() > 0.5 ? PowerUpType.TRIPLE_SHOT : PowerUpType.SHIELD;
    powerUpsRef.current.push({
      x,
      y,
      width: POWERUP_SIZE,
      height: POWERUP_SIZE,
      type,
      speed: POWERUP_SPEED,
      color: type === PowerUpType.TRIPLE_SHOT ? '#fbbf24' : '#60a5fa'
    });
  };

  const shoot = () => {
    const p = playerRef.current;
    const color = p.tripleShotTimer > 0 ? '#fbbf24' : '#fef08a';
    
    soundService.playShoot();

    if (p.tripleShotTimer > 0) {
      bulletsRef.current.push(
        { x: p.x + p.width / 2 - BULLET_WIDTH / 2, y: p.y, width: BULLET_WIDTH, height: BULLET_HEIGHT, speed: BULLET_SPEED, damage: 1, color, angle: 0 },
        { x: p.x + p.width / 2 - BULLET_WIDTH / 2, y: p.y, width: BULLET_WIDTH, height: BULLET_HEIGHT, speed: BULLET_SPEED, damage: 1, color, angle: -0.2 },
        { x: p.x + p.width / 2 - BULLET_WIDTH / 2, y: p.y, width: BULLET_WIDTH, height: BULLET_HEIGHT, speed: BULLET_SPEED, damage: 1, color, angle: 0.2 }
      );
    } else {
      bulletsRef.current.push({
        x: p.x + p.width / 2 - BULLET_WIDTH / 2,
        y: p.y,
        width: BULLET_WIDTH,
        height: BULLET_HEIGHT,
        speed: BULLET_SPEED,
        damage: 1,
        color,
        angle: 0
      });
    }
  };

  const update = () => {
    if (gameState !== GameState.PLAYING || isPaused) return;

    frameCountRef.current++;
    const p = playerRef.current;

    // Player Movement
    if (keysRef.current.has('ArrowLeft') || keysRef.current.has('KeyA')) p.x -= p.speed;
    if (keysRef.current.has('ArrowRight') || keysRef.current.has('KeyD')) p.x += p.speed;
    if (keysRef.current.has('ArrowUp') || keysRef.current.has('KeyW')) p.y -= p.speed;
    if (keysRef.current.has('ArrowDown') || keysRef.current.has('KeyS')) p.y += p.speed;

    // Bounds
    p.x = Math.max(0, Math.min(CANVAS_WIDTH - p.width, p.x));
    p.y = Math.max(0, Math.min(CANVAS_HEIGHT - p.height, p.y));

    // Shooting
    const shootCooldown = 6; // Even faster and more consistent
    if (keysRef.current.has('Space')) {
      if (frameCountRef.current - lastShootFrameRef.current >= shootCooldown) {
        shoot();
        lastShootFrameRef.current = frameCountRef.current;
      }
    }

    // Timers
    if (p.invincibleTimer > 0) p.invincibleTimer--;
    else p.invincible = false;

    if (p.tripleShotTimer > 0) {
      p.tripleShotTimer--;
      if (p.tripleShotTimer === 0 && !p.shieldActive) {
        soundService.stopPowerUpActive();
      }
    }

    if (p.shieldActive && p.health > 0) {
      // Shield is active, sound should be playing
    } else if (!p.tripleShotTimer) {
      // No triple shot and no shield (handled in collision)
    }

    // Stars
    starsRef.current.forEach(star => {
      star.y += star.speed;
      if (star.y > CANVAS_HEIGHT) {
        star.y = -10;
        star.x = Math.random() * CANVAS_WIDTH;
      }
    });

    // Bullets
    bulletsRef.current.forEach((b, i) => {
      b.y -= b.speed;
      b.x += Math.sin(b.angle) * b.speed;
      if (b.y < -20) bulletsRef.current.splice(i, 1);
    });

    // Enemies
    const spawnRate = Math.max(20, 60 - (p.level * 5));
    if (frameCountRef.current - lastEnemySpawnRef.current > spawnRate) {
      spawnEnemy();
      lastEnemySpawnRef.current = frameCountRef.current;
    }

    enemiesRef.current.forEach((e, i) => {
      e.y += e.speed;
      
      // Escape penalty
      if (e.y > CANVAS_HEIGHT) {
        enemiesRef.current.splice(i, 1);
        p.score = Math.max(0, p.score - 50);
        // Warning effect could be added here
      }

      // Collision with Bullets
      bulletsRef.current.forEach((b, bi) => {
        if (
          b.x < e.x + e.width &&
          b.x + b.width > e.x &&
          b.y < e.y + e.height &&
          b.y + b.height > e.y
        ) {
          e.health -= b.damage;
          bulletsRef.current.splice(bi, 1);
          
          if (e.health <= 0) {
            soundService.playExplosion();
            createExplosion(e.x + e.width / 2, e.y + e.height / 2, e.color);
            p.score += e.points;
            enemiesKilledRef.current++;
            noDamageKillCountRef.current++;
            spawnPowerUp(e.x, e.y);
            enemiesRef.current.splice(i, 1);

            // Achievements
            if (enemiesKilledRef.current === 1) unlockAchievement('first_blood');
            if (p.score >= 5000) unlockAchievement('ace_pilot');
            if (noDamageKillCountRef.current >= 50) unlockAchievement('untouchable');
          }
        }
      });

      // Collision with Player
      if (
        !p.invincible &&
        p.x < e.x + e.width &&
        p.x + p.width > e.x &&
        p.y < e.y + e.height &&
        p.y + p.height > e.y
      ) {
        if (p.shieldActive) {
          p.shieldActive = false;
          if (p.tripleShotTimer <= 0) {
            soundService.stopPowerUpActive();
          }
          soundService.playExplosion();
          createExplosion(p.x + p.width / 2, p.y + p.height / 2, '#60a5fa', 20);
        } else {
          p.health--;
          p.invincible = true;
          p.invincibleTimer = INVINCIBILITY_DURATION;
          noDamageKillCountRef.current = 0;
          createExplosion(p.x + p.width / 2, p.y + p.height / 2, '#ef4444', 20);
        }
        enemiesRef.current.splice(i, 1);
        
        if (p.health <= 0) {
          onGameOver(p.score, p.level, achievementsRef.current.filter(a => a.unlocked).map(a => a.id));
        }
      }
    });

    // Power Ups
    powerUpsRef.current.forEach((pu, i) => {
      pu.y += pu.speed;
      if (pu.y > CANVAS_HEIGHT) powerUpsRef.current.splice(i, 1);

      if (
        p.x < pu.x + pu.width &&
        p.x + p.width > pu.x &&
        p.y < pu.y + pu.height &&
        p.y + p.height > pu.y
      ) {
        soundService.playPowerUpCollect();
        soundService.startPowerUpActive();
        powerUpsCollectedRef.current++;
        if (pu.type === PowerUpType.TRIPLE_SHOT) {
          p.tripleShotTimer = POWERUP_DURATION;
        } else {
          p.shieldActive = true;
        }
        powerUpsRef.current.splice(i, 1);
        if (powerUpsCollectedRef.current === 5) unlockAchievement('power_hungry');
      }
    });

    // Particles
    particlesRef.current.forEach((part, i) => {
      part.x += part.vx;
      part.y += part.vy;
      part.life++;
      if (part.life >= part.maxLife) particlesRef.current.splice(i, 1);
    });

    // Level Up
    const nextLevelScore = p.level * 2000;
    if (p.score >= nextLevelScore) {
      p.level++;
      enemiesRef.current = []; // Clear screen
      onLevelUp(p.level);
      if (p.level === 3) unlockAchievement('survivor');
    }

    // Throttle UI updates to improve performance
    if (frameCountRef.current % 5 === 0) {
      onUpdateStats(p.score, p.level, p.health, p.tripleShotTimer, p.shieldActive);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Particles
    particlesRef.current.forEach(part => {
      ctx.fillStyle = part.color;
      ctx.globalAlpha = 1 - (part.life / part.maxLife);
      ctx.fillRect(part.x, part.y, part.size, part.size);
    });
    ctx.globalAlpha = 1;

    // Bullets
    bulletsRef.current.forEach(b => {
      ctx.fillStyle = b.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = b.color;
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.shadowBlur = 0;
    });

    // Power Ups
    powerUpsRef.current.forEach(pu => {
      const imgKey = pu.type === PowerUpType.TRIPLE_SHOT ? 'powerup_triple' : 'powerup_shield';
      const img = imagesRef.current[imgKey];

      if (img) {
        ctx.drawImage(img, pu.x, pu.y, pu.width, pu.height);
      } else {
        ctx.fillStyle = pu.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = pu.color;
        ctx.beginPath();
        ctx.arc(pu.x + pu.width / 2, pu.y + pu.height / 2, pu.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(pu.type === PowerUpType.TRIPLE_SHOT ? 'T' : 'S', pu.x + pu.width / 2, pu.y + pu.height / 2 + 6);
      }
    });

    // Enemies
    enemiesRef.current.forEach(e => {
      const imgKey = e.type === EnemyType.HEAVY ? 'enemy_heavy' : (e.type === EnemyType.FAST ? 'enemy_fast' : 'enemy_basic');
      const img = imagesRef.current[imgKey];

      if (img) {
        ctx.drawImage(img, e.x, e.y, e.width, e.height);
      } else {
        ctx.fillStyle = e.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = e.color;
        
        ctx.beginPath();
        if (e.type === EnemyType.HEAVY) {
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + e.width, e.y);
          ctx.lineTo(e.x + e.width * 0.8, e.y + e.height);
          ctx.lineTo(e.x + e.width * 0.2, e.y + e.height);
        } else {
          ctx.moveTo(e.x + e.width / 2, e.y + e.height);
          ctx.lineTo(e.x, e.y);
          ctx.lineTo(e.x + e.width, e.y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Health bar for heavy
      if (e.type === EnemyType.HEAVY) {
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(e.x, e.y - 10, e.width, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(e.x, e.y - 10, (e.health / e.maxHealth) * e.width, 4);
      }
    });

    // Player
    const p = playerRef.current;
    if (!p.invincible || frameCountRef.current % 10 < 5) {
      const img = imagesRef.current['player'];
      
      if (img) {
        ctx.drawImage(img, p.x, p.y, p.width, p.height);
      } else {
        ctx.fillStyle = '#6366f1';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#6366f1';
        
        ctx.beginPath();
        ctx.moveTo(p.x + p.width / 2, p.y);
        ctx.lineTo(p.x, p.y + p.height);
        ctx.lineTo(p.x + p.width / 2, p.y + p.height * 0.8);
        ctx.lineTo(p.x + p.width, p.y + p.height);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#93c5fd';
        ctx.beginPath();
        ctx.arc(p.x + p.width / 2, p.y + p.height * 0.4, p.width * 0.15, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shield
      if (p.shieldActive) {
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#60a5fa';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x + p.width / 2, p.y + p.height / 2, p.width * 0.8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }
  };

  const loop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    update();
    draw(ctx);
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, isPaused]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="max-w-full h-auto rounded-lg shadow-2xl cursor-none will-change-transform"
      onMouseMove={handleTouch}
      onTouchMove={handleTouch}
    />
  );
};

export default GameEngine;
