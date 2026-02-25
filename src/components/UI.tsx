import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Info, Keyboard, MousePointer2, Shield, Zap, Target, Trophy, Star, LogOut, Rocket, Globe, Orbit } from 'lucide-react';

export const StartScreen: React.FC<{ onStart: () => void }> = ({ onStart }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ 
      opacity: 1, 
      scale: 1,
      x: [0, -1, 1, -1, 1, 0],
      y: [0, 1, -1, 1, -1, 0]
    }}
    transition={{
      opacity: { duration: 0.5 },
      scale: { duration: 0.5 },
      x: { duration: 0.5, repeat: Infinity, repeatType: "mirror" },
      y: { duration: 0.4, repeat: Infinity, repeatType: "mirror" }
    }}
    exit={{ opacity: 0, scale: 1.1 }}
    className="relative flex flex-col items-center justify-center text-center p-12 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl max-w-2xl mx-auto overflow-hidden"
  >
    {/* Decorative Space Elements */}
    <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-purple-500/10 rounded-full blur-[100px]" />

    {/* Floating Icons */}
    <motion.div 
      animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      className="absolute top-10 right-10 text-indigo-500/30"
    >
      <Rocket size={48} />
    </motion.div>
    <motion.div 
      animate={{ y: [0, 15, 0], rotate: [0, -10, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      className="absolute bottom-20 left-10 text-cyan-500/30"
    >
      <Globe size={64} />
    </motion.div>
    <motion.div 
      animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.4, 0.2] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className="absolute top-1/4 left-1/4 text-fuchsia-500/20"
    >
      <Orbit size={120} />
    </motion.div>

    <h1 className="text-5xl md:text-6xl font-display font-bold mb-2 whitespace-nowrap relative z-10">
      <span className="italic text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">Joanne</span>
      <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(168,85,247,0.4)]">星际先锋</span>
    </h1>
    <p className="text-white/60 mb-8 font-display tracking-widest uppercase text-sm relative z-10">Joanne Interstellar Pioneer</p>
    
    <button 
      onClick={onStart}
      className="group relative px-12 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-full font-bold text-xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-indigo-500/20"
    >
      <span className="flex items-center gap-2">
        <Play className="fill-current" size={24} />
        开始航行
      </span>
    </button>

    <div className="mt-12 grid grid-cols-2 gap-4 text-left w-full">
      <div className="p-4 glass rounded-xl">
        <h3 className="flex items-center gap-2 text-indigo-300 font-bold mb-2">
          <Keyboard size={18} /> 操作指南
        </h3>
        <ul className="text-xs text-white/70 space-y-1">
          <li>方向键 / WASD: 移动</li>
          <li>空格: 射击</li>
          <li>P键: 暂停</li>
        </ul>
      </div>
      <div className="p-4 glass rounded-xl">
        <h3 className="flex items-center gap-2 text-cyan-300 font-bold mb-2">
          <Zap size={18} /> 道具说明
        </h3>
        <ul className="text-xs text-white/70 space-y-1">
          <li>黄色: 三向子弹</li>
          <li>蓝色: 能量护盾</li>
        </ul>
      </div>
    </div>
  </motion.div>
);

export const HUD = React.memo(({ 
  score, 
  level, 
  health, 
  tripleShotTime,
  shieldActive,
  onQuit 
}: { 
  score: number; 
  level: number; 
  health: number; 
  tripleShotTime: number;
  shieldActive: boolean;
  onQuit: () => void 
}) => (
  <div className="absolute top-0 left-0 w-full p-6 flex flex-col items-center pointer-events-none gap-4">
    <div className="w-full flex justify-between items-start">
      <div className="flex flex-col gap-2">
        <div className="glass px-4 py-2 rounded-xl flex items-center gap-4 pointer-events-auto">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-tighter text-white/50">Score</span>
            <span className="text-2xl font-mono font-bold text-indigo-400">{score.toLocaleString()}</span>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-tighter text-white/50">Level</span>
            <span className="text-2xl font-mono font-bold text-cyan-400">{level}</span>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <button 
            onClick={onQuit}
            className="flex items-center gap-2 px-3 py-2 bg-red-500/20 hover:bg-red-500/40 border border-red-500/30 rounded-lg transition-all text-red-400 hover:text-white group"
            title="返回主菜单"
          >
            <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-xs font-bold whitespace-nowrap">返回主菜单</span>
          </button>
        </div>

        {/* Triple Shot Progress Bar */}
        <AnimatePresence>
          {tripleShotTime > 0 && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass px-4 py-2 rounded-xl flex flex-col gap-1 w-48 pointer-events-auto"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-yellow-400">
                  <Zap size={12} fill="currentColor" />
                  <span className="text-[10px] uppercase font-bold">三发子弹</span>
                </div>
                <span className="text-[10px] font-mono text-white/50">{(tripleShotTime / 60).toFixed(1)}s</span>
              </div>
              <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: "100%" }}
                  animate={{ 
                    width: `${(tripleShotTime / 600) * 100}%`,
                    backgroundColor: tripleShotTime < 120 ? ["#facc15", "#ef4444", "#facc15"] : "#facc15"
                  }}
                  transition={{ 
                    width: { ease: "linear", duration: 0.1 },
                    backgroundColor: { duration: 0.5, repeat: Infinity }
                  }}
                  className="h-full shadow-[0_0_8px_rgba(250,204,21,0.5)]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col items-end gap-2">
        <div className="flex gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <motion.div
              key={i}
              animate={{ 
                scale: i < health ? 1 : 0.8,
                opacity: i < health ? 1 : 0.2
              }}
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${i < health ? 'bg-red-500/20 text-red-500 border border-red-500/30' : 'bg-white/5 text-white/20'}`}
            >
              <Shield size={18} fill={i < health ? "currentColor" : "none"} />
            </motion.div>
          ))}
        </div>

        {/* Shield Status */}
        <AnimatePresence>
          {shieldActive && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-2 px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full text-blue-400"
            >
              <Shield size={12} fill="currentColor" />
              <span className="text-[10px] font-bold uppercase tracking-wider">护盾激活</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  </div>
));

export const PauseScreen: React.FC<{ onResume: () => void; onQuit: () => void }> = ({ onResume, onQuit }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
  >
    <div className="glass p-8 rounded-3xl text-center max-w-xs w-full">
      <h2 className="text-3xl font-display font-bold mb-8">游戏暂停</h2>
      <div className="flex flex-col gap-4">
        <button 
          onClick={onResume}
          className="w-full py-3 bg-white text-black rounded-xl font-bold hover:bg-white/90 transition-colors"
        >
          继续游戏
        </button>
        <button 
          onClick={onQuit}
          className="w-full py-3 glass rounded-xl font-bold hover:bg-white/10 transition-colors"
        >
          退出
        </button>
      </div>
    </div>
  </motion.div>
);

export const GameOverScreen: React.FC<{ 
  score: number; 
  level: number; 
  achievements: string[]; 
  onRestart: () => void 
}> = ({ score, level, achievements, onRestart }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center text-center p-8 glass rounded-3xl max-w-md mx-auto"
  >
    <h2 className="text-5xl font-display font-bold mb-2 text-red-500">任务失败</h2>
    <p className="text-white/50 mb-8">战机已被摧毁，指挥官</p>

    <div className="grid grid-cols-2 gap-4 w-full mb-8">
      <div className="p-4 glass rounded-2xl">
        <span className="block text-xs text-white/40 uppercase mb-1">最终得分</span>
        <span className="text-3xl font-mono font-bold text-indigo-400">{score.toLocaleString()}</span>
      </div>
      <div className="p-4 glass rounded-2xl">
        <span className="block text-xs text-white/40 uppercase mb-1">到达关卡</span>
        <span className="text-3xl font-mono font-bold text-cyan-400">{level}</span>
      </div>
    </div>

    <div className="w-full text-left mb-8">
      <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
        <Trophy size={16} className="text-yellow-500" /> 获得成就 ({achievements.length})
      </h3>
      <div className="flex flex-wrap gap-2">
        {achievements.length > 0 ? achievements.map(id => (
          <div key={id} className="px-3 py-1 glass rounded-full text-[10px] font-bold uppercase tracking-wider text-white/80">
            {id.replace('_', ' ')}
          </div>
        )) : (
          <p className="text-xs text-white/30 italic">本次航行未获得新成就</p>
        )}
      </div>
    </div>

    <button 
      onClick={onRestart}
      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-xl transition-all shadow-lg shadow-indigo-500/20"
    >
      重新开始
    </button>
  </motion.div>
);

export const AchievementToast: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <motion.div
    initial={{ x: 300, opacity: 0, scale: 0.8 }}
    animate={{ x: 0, opacity: 1, scale: 1 }}
    exit={{ x: 300, opacity: 0, scale: 0.8 }}
    whileHover={{ scale: 1.05 }}
    className="fixed bottom-8 right-8 glass p-4 rounded-2xl flex items-center gap-4 shadow-[0_0_30px_rgba(234,179,8,0.3)] border-yellow-500/50 z-[100]"
  >
    <motion.div 
      animate={{ rotate: [0, 10, -10, 0] }}
      transition={{ repeat: Infinity, duration: 2 }}
      className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center text-yellow-500 shadow-[inset_0_0_10px_rgba(234,179,8,0.2)]"
    >
      <Star size={24} fill="currentColor" />
    </motion.div>
    <div className="text-left">
      <h4 className="text-sm font-bold text-yellow-500 flex items-center gap-2">
        🏆 成就解锁！
      </h4>
      <p className="text-xs font-bold text-white">{title}</p>
      <p className="text-[10px] text-white/50">{description}</p>
    </div>
  </motion.div>
);

export const LevelUpNotification: React.FC<{ level: number }> = ({ level }) => (
  <motion.div
    initial={{ scale: 0.5, opacity: 0 }}
    animate={{ scale: [0.5, 1.2, 1], opacity: 1 }}
    exit={{ scale: 1.5, opacity: 0 }}
    className="absolute inset-0 flex items-center justify-center z-[100] pointer-events-none"
  >
    <div className="flex flex-col items-center">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="text-cyan-400 mb-4"
      >
        <Star size={80} fill="currentColor" className="drop-shadow-[0_0_20px_rgba(34,211,238,0.8)]" />
      </motion.div>
      <h2 className="text-6xl font-display font-bold text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.5)]">
        LEVEL <span className="text-cyan-400">{level}</span>
      </h2>
      <p className="text-xl font-display tracking-[0.5em] text-cyan-400/80 uppercase mt-2">战斗升级</p>
    </div>
  </motion.div>
);
