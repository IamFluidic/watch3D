/**
 * Physically Modeled Swiss Lever Escapement & Horological Acoustic Synthesizer
 * Synthesizes the authentic 3-transient acoustic signature of a 28,800 vph (4 Hz)
 * mechanical calibre:
 *   1. Unlocking click (ruby pallet releases escape wheel tooth)
 *   2. Impulse jewel strike (4.2 kHz crisp transient)
 *   3. Drop lock resonance (high-Q metallic hairspring shimmer + filtered noise burst)
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.isMuted = true; // User must explicitly enable sound via gesture
    this.tickTimer = null;
    this.tickState = 0; // Alternates lift (tick) / drop (tock)
    this.isHeartbeatMode = false;
    this.timeSpeed = 1;
    this.lastBeatTimestamp = 0;
  }

  setHeartbeatMode(active) {
    this.isHeartbeatMode = active;
  }

  setTimeSpeed(mult) {
    const next = Math.max(1, Number(mult) || 1);
    if (this.timeSpeed !== next) {
      this.timeSpeed = next;
      if (!this.isMuted) {
        this.stopTicking();
        this.startTicking();
      }
    }
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
        this.noiseBuffer = this._createMicroNoiseBuffer();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _createMicroNoiseBuffer() {
    if (!this.ctx) return null;
    const length = Math.floor(this.ctx.sampleRate * 0.04); // 40ms transient burst
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      // Exponentially decaying impulse noise
      const env = Math.exp(-i / (length * 0.18));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    return buffer;
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    if (!this.isMuted) {
      this.startTicking();
      this.playRatchet();
    } else {
      this.stopTicking();
    }
    return !this.isMuted;
  }

  // Synthesized 3-Transient Swiss Lever Escapement Tick (28,800 vph = 8 beats/sec = 125ms)
  startTicking() {
    if (this.tickTimer || this.isMuted || !this.ctx) return;

    // Cap audible tick interval gracefully during Time-Warp so it sounds like a rapid chronograph spin, never harsh clipping
    const intervalMs = this.timeSpeed === 1 ? 125 : (this.timeSpeed <= 60 ? 62 : 44);

    this.tickTimer = setInterval(() => {
      if (this.isMuted || !this.ctx || this.ctx.state !== 'running') return;
      this.tickState = 1 - this.tickState;
      this.lastBeatTimestamp = performance.now();
      this._triggerEscapementImpulse(this.tickState === 0);
    }, intervalMs);
  }

  _triggerEscapementImpulse(isTick) {
    const now = this.ctx.currentTime;
    const hb = this.isHeartbeatMode;

    // 1. Metallic Impulse Transient (Escape wheel tooth striking ruby pallet)
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    const baseFreq = hb
      ? (isTick ? 1950 : 1580)
      : (isTick ? 4450 : 3920);

    osc.type = hb ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(hb ? 180 : 1150, now + 0.014);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(baseFreq * 0.92, now);
    filter.Q.setValueAtTime(hb ? 2.4 : 5.2, now);

    const vol = hb ? 0.075 : 0.036;
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(vol, now + 0.0012);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + (hb ? 0.034 : 0.015));

    osc.connect(filter);
    filter.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + (hb ? 0.038 : 0.018));

    // 2. Micro-Noise Drop Lock Burst (gives tactile brass/ruby crispness)
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(isTick ? 6200 : 5300, now + 0.004);
      hp.Q.setValueAtTime(3.2, now + 0.004);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(hb ? 0.042 : 0.024, now + 0.004);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now + 0.004);
      noise.stop(now + 0.022);
    }

    // 3. Subtle Sub-Harmonic Heartbeat Thump (Only during isolated Mechanical Heart chapter)
    if (hb) {
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(isTick ? 92 : 76, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.075);

      subGain.gain.setValueAtTime(0.055, now);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      sub.connect(subGain);
      subGain.connect(this.ctx.destination);
      sub.start(now);
      sub.stop(now + 0.085);
    }
  }

  stopTicking() {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  // Tactile Crown-Winding Ratchet Click (3 rapid micro-detents when changing editions / straps)
  playRatchet() {
    if (this.isMuted || !this.ctx) return;
    try {
      [0, 0.028, 0.056].forEach((offset, idx) => {
        const t = this.ctx.currentTime + offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1400 + idx * 240, t);
        osc.frequency.exponentialRampToValueAtTime(380, t + 0.018);
        gain.gain.setValueAtTime(0.045, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.020);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.022);
      });
    } catch {}
  }

  // Subtle Laser-Etch Tick when typing live Caseback Engraving
  playLaserEtch() {
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2800 + Math.random() * 400, t);
      osc.frequency.exponentialRampToValueAtTime(900, t + 0.012);
      gain.gain.setValueAtTime(0.028, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.014);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.015);
    } catch {}
  }

  // Tactile interaction click on hover / button tap
  playClick(pitch = 520, duration = 0.03) {
    if (this.isMuted || !this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {}
  }
}

export const soundEngine = new SoundEngine();
