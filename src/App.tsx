/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, Achievement } from './types';
import GameEngine from './components/GameEngine';
import Starfield from './components/Starfield';
import { 
  StartScreen, 
  HUD, 
  PauseScreen, 
  GameOverScreen, 
  AchievementToast,
  LevelUpNotification
} from './components/UI';
import { Info, Shield, Zap, Target, MousePointer2, Keyboard, Rocket, Volume2, VolumeX } from 'lucide-react';
import { soundService } from './services/soundService';
import { useRef } from 'react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [isPaused, setIsPaused] = useState(false);
  const [stats, setStats] = useState({ 
    score: 0, 
    level: 1, 
    health: 3, 
    tripleShotTime: 0, 
    shieldActive: false 
  });
  const [gameOverData, setGameOverData] = useState<{ score: number; level: number; achievements: string[] } | null>(null);
  const [activeAchievement, setActiveAchievement] = useState<Achievement | null>(null);
  const [showLevelUp, setShowLevelUp] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  
  useEffect(() => {
    soundService.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    if (gameState === GameState.PLAYING && !isPaused) {
      soundService.startBGM();
    } else {
      soundService.stopBGM();
      soundService.stopPowerUpActive();
    }
  }, [gameState, isPaused]);

  const handleStart = () => {
    soundService.playShoot(); // Ensure AudioContext is resumed on user gesture
    setGameState(GameState.PLAYING);
    setStats({ 
      score: 0, 
      level: 1, 
      health: 3, 
      tripleShotTime: 0, 
      shieldActive: false 
    });
    setGameOverData(null);
  };

  const handleGameOver = (score: number, level: number, achievements: string[]) => {
    setGameState(GameState.GAME_OVER);
    setGameOverData({ score, level, achievements });
  };

  const handleUpdateStats = (score: number, level: number, health: number, tripleShotTime: number, shieldActive: boolean) => {
    setStats({ score, level, health, tripleShotTime, shieldActive });
  };

  const handleAchievementUnlocked = (achievement: Achievement) => {
    soundService.playAchievement();
    setActiveAchievement(achievement);
    setTimeout(() => setActiveAchievement(null), 3000);
  };

  const handleLevelUp = (level: number) => {
    soundService.playLevelUp();
    setShowLevelUp(level);
    setTimeout(() => setShowLevelUp(null), 2000);
  };

  const togglePause = useCallback(() => {
    if (gameState === GameState.PLAYING) {
      setIsPaused(prev => !prev);
    }
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyP' || e.code === 'Escape') {
        togglePause();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePause]);

  return (
    <div className="relative w-full h-screen flex items-center justify-center overflow-hidden font-sans">
      {/* Background Starfield (Global Layer) */}
      <Starfield />
      
      {/* Animated Space Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[150px] animate-pulse delay-700" />
      <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-cyan-500/5 rounded-full blur-[100px] animate-pulse delay-1000" />
      
      {/* Background Floating Icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
        <motion.div 
          animate={{ x: [-100, 2000], y: [100, 500] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-20 left-0 text-white"
        >
          <Rocket size={32} />
        </motion.div>
        <motion.div 
          animate={{ x: [2000, -100], y: [600, 200] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute top-40 right-0 text-white"
        >
          <Rocket size={24} className="rotate-180" />
        </motion.div>
        <div className="absolute top-1/3 left-1/4 w-32 h-32 border border-white/10 rounded-full animate-spin-slow" />
        <div className="absolute bottom-1/4 right-1/3 w-48 h-48 border border-white/5 rounded-full animate-pulse" />
      </div>
      
      <div className="scanline" />

      {/* Main Game Container */}
      <main className="relative z-10 flex flex-col lg:flex-row items-center gap-8 p-4 max-w-7xl w-full h-full lg:h-auto">
        
        {/* Left Sidebar - Info (Desktop Only) */}
        <aside className="hidden lg:flex flex-col gap-4 w-64 shrink-0">
          <div className="glass p-6 rounded-3xl">
            <h3 className="flex items-center gap-2 text-indigo-300 font-bold mb-4">
              <Info size={18} /> 任务简报
            </h3>
            <p className="text-xs text-white/60 leading-relaxed">
              Joanne，你是最后的星际先锋。敌军舰队正在逼近，你的任务是拦截并摧毁所有来袭敌机。
            </p>
          </div>

          <div className="glass p-6 rounded-3xl">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">战术装备</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center text-yellow-500">
                  <Zap size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold">三向子弹</p>
                  <p className="text-[10px] text-white/40">大幅提升火力覆盖范围</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-500">
                  <Shield size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold">能量护盾</p>
                  <p className="text-[10px] text-white/40">抵御一次致命伤害</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Game Viewport */}
        <div className="relative flex-1 aspect-[8/9] max-h-[90vh] bg-black/40 rounded-3xl border border-white/5 overflow-hidden shadow-2xl shadow-indigo-500/10">
          <AnimatePresence mode="wait">
            {gameState === GameState.START && (
              <div key="start" className="absolute inset-0 z-50 flex items-center justify-center">
                <StartScreen onStart={handleStart} />
              </div>
            )}

            {gameState === GameState.GAME_OVER && gameOverData && (
              <div key="gameover" className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
                <GameOverScreen 
                  {...gameOverData} 
                  onRestart={handleStart} 
                />
              </div>
            )}
          </AnimatePresence>

          {(gameState === GameState.PLAYING || gameState === GameState.PAUSED) && (
            <>
              <GameEngine 
                gameState={gameState}
                isPaused={isPaused}
                onGameOver={handleGameOver}
                onUpdateStats={handleUpdateStats}
                onAchievementUnlocked={handleAchievementUnlocked}
                onLevelUp={handleLevelUp}
              />
              <HUD {...stats} onQuit={() => setGameState(GameState.START)} />
              <AnimatePresence>
                {isPaused && (
                  <PauseScreen 
                    onResume={() => setIsPaused(false)} 
                    onQuit={() => setGameState(GameState.START)} 
                  />
                )}
                {showLevelUp && (
                  <LevelUpNotification level={showLevelUp} />
                )}
              </AnimatePresence>
              
              {/* Mute Toggle */}
              <button 
                onClick={() => setIsMuted(prev => !prev)}
                className="absolute bottom-6 right-6 p-3 glass rounded-full pointer-events-auto text-white/50 hover:text-white transition-colors z-[60]"
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            </>
          )}
        </div>

        {/* Right Sidebar - Controls (Desktop Only) */}
        <aside className="hidden lg:flex flex-col gap-4 w-64 shrink-0">
          <div className="glass p-6 rounded-3xl">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">控制系统</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 glass rounded-lg flex items-center justify-center">
                  <Keyboard size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold">键盘控制</p>
                  <p className="text-[10px] text-white/40">WASD / 方向键</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 glass rounded-lg flex items-center justify-center">
                  <MousePointer2 size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold">触控/鼠标</p>
                  <p className="text-[10px] text-white/40">直接拖动战机</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass p-6 rounded-3xl">
            <h3 className="flex items-center gap-2 text-red-400 font-bold mb-4">
              <Target size={18} /> 敌机情报
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-emerald-400 font-bold">基础型</span>
                <span className="text-white/40">中速 / 低血</span>
              </div>
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-blue-400 font-bold">侦察型</span>
                <span className="text-white/40">极速 / 低血</span>
              </div>
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-red-400 font-bold">重装型</span>
                <span className="text-white/40">慢速 / 高血</span>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Achievement Toasts */}
      <AnimatePresence>
        {activeAchievement && (
          <AchievementToast 
            title={activeAchievement.title} 
            description={activeAchievement.description} 
          />
        )}
      </AnimatePresence>

      {/* Mobile Controls Hint */}
      <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-white/20 uppercase tracking-widest pointer-events-none">
        拖动屏幕控制战机
      </div>
    </div>
  );
}
