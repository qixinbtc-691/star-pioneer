export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 900;

export const PLAYER_SIZE = 40;
export const PLAYER_SPEED = 10;
export const PLAYER_MAX_HEALTH = 3;
export const INVINCIBILITY_DURATION = 120; // frames

export const BULLET_WIDTH = 4;
export const BULLET_HEIGHT = 15;
export const BULLET_SPEED = 20;

export const ENEMY_CONFIGS = {
  BASIC: {
    width: 40,
    height: 40,
    speed: 4,
    health: 1,
    points: 100,
    color: '#34d399', // emerald-400
  },
  FAST: {
    width: 30,
    height: 30,
    speed: 8,
    health: 1,
    points: 150,
    color: '#60a5fa', // blue-400
  },
  HEAVY: {
    width: 60,
    height: 60,
    speed: 2,
    health: 3,
    points: 300,
    color: '#f87171', // red-400
  },
};

export const POWERUP_SIZE = 30;
export const POWERUP_SPEED = 2;
export const POWERUP_DURATION = 600; // frames (10 seconds at 60fps)

export const ACHIEVEMENTS_LIST = [
  {
    id: 'first_blood',
    title: '第一滴血',
    description: '击毁第一架敌机',
    icon: 'Target',
  },
  {
    id: 'survivor',
    title: '生存者',
    description: '达到第3关',
    icon: 'Shield',
  },
  {
    id: 'power_hungry',
    title: '能量狂人',
    description: '收集5个道具',
    icon: 'Zap',
  },
  {
    id: 'ace_pilot',
    title: '王牌飞行员',
    description: '分数超过5000分',
    icon: 'Trophy',
  },
  {
    id: 'untouchable',
    title: '不可触碰',
    description: '单局内未受伤害击毁50架敌机',
    icon: 'Star',
  },
];
