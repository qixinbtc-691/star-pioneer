/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;
  private powerUpOscillator: OscillatorNode | null = null;
  private powerUpGain: GainNode | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.updateMasterVolume();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
    this.updateMasterVolume();
  }

  private updateMasterVolume() {
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 1, this.ctx?.currentTime || 0, 0.1);
    }
  }

  playShoot() {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playExplosion() {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    
    // Low thump
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.2);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(now + 0.2);

    // High crackle/noise
    const noiseOsc = this.ctx.createOscillator();
    const noiseGain = this.ctx.createGain();
    noiseOsc.type = 'square';
    noiseOsc.frequency.setValueAtTime(1000 + Math.random() * 2000, now);
    noiseGain.gain.setValueAtTime(0.05, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    noiseOsc.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noiseOsc.start();
    noiseOsc.stop(now + 0.1);
  }

  playLevelUp() {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    // Arpeggio up
    [440, 554, 659, 880, 1108, 1318].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      gain.gain.setValueAtTime(0, now + i * 0.05);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.05 + 0.02);
      gain.gain.linearRampToValueAtTime(0, now + i * 0.05 + 0.2);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.3);
    });
  }

  playAchievement() {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (Major chord)
    
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      
      gain.gain.setValueAtTime(0, now + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.15, now + i * 0.1 + 0.05);
      gain.gain.linearRampToValueAtTime(0, now + i * 0.1 + 0.3);
      
      osc.connect(gain);
      gain.connect(this.masterGain!);
      
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.4);
    });
  }

  playPowerUpCollect() {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
    
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      
      gain.gain.setValueAtTime(0, now + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.1 + 0.05);
      gain.gain.linearRampToValueAtTime(0, now + i * 0.1 + 0.15);
      
      osc.connect(gain);
      gain.connect(this.masterGain!);
      
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.2);
    });
  }

  startPowerUpActive() {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted || this.powerUpOscillator) return;

    this.powerUpOscillator = this.ctx.createOscillator();
    this.powerUpGain = this.ctx.createGain();

    this.powerUpOscillator.type = 'sine';
    this.powerUpOscillator.frequency.setValueAtTime(220, this.ctx.currentTime);
    
    // Low volume oscillating hum
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(2, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(10, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(this.powerUpOscillator.frequency);
    lfo.start();

    this.powerUpGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.powerUpGain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.5); // Slightly louder

    this.powerUpOscillator.connect(this.powerUpGain);
    this.powerUpGain.connect(this.masterGain);

    this.powerUpOscillator.start();
  }

  stopPowerUpActive() {
    if (this.powerUpOscillator && this.ctx && this.powerUpGain) {
      const now = this.ctx.currentTime;
      this.powerUpGain.gain.cancelScheduledValues(now);
      this.powerUpGain.gain.setValueAtTime(this.powerUpGain.gain.value, now);
      this.powerUpGain.gain.linearRampToValueAtTime(0, now + 0.3);
      
      const osc = this.powerUpOscillator;
      setTimeout(() => {
        osc.stop();
        osc.disconnect();
      }, 400);
      
      this.powerUpOscillator = null;
      this.powerUpGain = null;
    }
  }

  // Background Music
  private bgmOsc: OscillatorNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmInterval: any = null;
  private bgmOscs: OscillatorNode[] = [];

  startBGM() {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted || this.bgmInterval) return;

    const now = this.ctx.currentTime;
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.setValueAtTime(0, now);
    this.bgmGain.gain.linearRampToValueAtTime(0.1, now + 1);
    this.bgmGain.connect(this.masterGain);

    let step = 0;
    const tempo = 120; // BPM
    const stepTime = 60 / tempo / 2; // 8th notes

    const playStep = () => {
      if (!this.ctx || !this.bgmGain || this.isMuted) return;
      const time = this.ctx.currentTime;
      
      // Kick drum on every 4th step (downbeat)
      if (step % 4 === 0) {
        const kick = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(150, time);
        kick.frequency.exponentialRampToValueAtTime(0.01, time + 0.1);
        kickGain.gain.setValueAtTime(0.3, time);
        kickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
        kick.connect(kickGain);
        kickGain.connect(this.bgmGain);
        kick.start(time);
        kick.stop(time + 0.1);
      }

      // Bass pulse
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      
      // Rhythmic pattern
      const pattern = [55, 55, 65.41, 48.99, 55, 55, 82.41, 73.42];
      const freq = pattern[step % pattern.length];
      
      osc.frequency.setValueAtTime(freq, time);
      
      g.gain.setValueAtTime(0.04, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, time);
      filter.Q.setValueAtTime(5, time);
      
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.bgmGain);
      
      osc.start(time);
      osc.stop(time + 0.15);
      
      // Snare-ish noise on steps 4 and 12 (backbeat)
      if (step % 8 === 4) {
        const snare = this.ctx.createOscillator();
        const snareG = this.ctx.createGain();
        snare.type = 'triangle';
        snare.frequency.setValueAtTime(200, time);
        snareG.gain.setValueAtTime(0.05, time);
        snareG.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
        snare.connect(snareG);
        snareG.connect(this.bgmGain);
        snare.start(time);
        snare.stop(time + 0.1);
      }

      // Hi-hats
      const noise = this.ctx.createOscillator();
      const noiseG = this.ctx.createGain();
      noise.type = 'square';
      noise.frequency.setValueAtTime(8000 + Math.random() * 2000, time);
      noiseG.gain.setValueAtTime(step % 2 === 0 ? 0.005 : 0.01, time);
      noiseG.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
      noise.connect(noiseG);
      noiseG.connect(this.bgmGain);
      noise.start(time);
      noise.stop(time + 0.03);

      step++;
    };

    // Initial call
    playStep();
    this.bgmInterval = setInterval(playStep, stepTime * 1000);
    this.bgmOsc = {} as any; // Dummy to track state
  }

  stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
      const g = this.bgmGain;
      setTimeout(() => {
        g.disconnect();
      }, 600);
      this.bgmGain = null;
      this.bgmOsc = null;
    }
  }
}

export const soundService = new SoundService();
