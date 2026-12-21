// Zero-asset procedural Web Audio spatial soundscape engine for Ivirral Technologies HQ.
// Starts muted and smoothly fades in on user click to comply with browser autoplay policies.

const ZONE_TONES = [
  { root: 110.0, fifth: 164.8, filter: 440, vol: 0.044 }, // 01 Exterior Arrival — open airy morning chord
  { root: 116.5, fifth: 174.6, filter: 410, vol: 0.042 }, // 02 Reception & Lobby — warm wood hospitality
  { root: 130.8, fifth: 196.0, filter: 430, vol: 0.040 }, // 03 Café & Design Commons — bright organic warmth
  { root: 146.8, fifth: 220.0, filter: 470, vol: 0.036 }, // 04 Software Studio — crisp focused hum
  { root: 123.5, fifth: 185.0, filter: 380, vol: 0.038 }, // 05 Executive Boardroom — resonant calm
  { root: 164.8, fifth: 246.9, filter: 650, vol: 0.042 }, // 06 AI & Automation Lab — crystalline precision
  { root: 98.0, fifth: 146.8, filter: 320, vol: 0.046 },  // 07 Cloud & Support Center — quiet airflow depth
  { root: 138.6, fifth: 207.7, filter: 520, vol: 0.045 }, // 08 Sky Pavilion — panoramic warm pad
];

export class SpatialAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.master = null;
    this.oscA = null;
    this.oscB = null;
    this.filter = null;
    this.noiseGain = null;
  }

  _initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(this.ctx.destination);

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 420;
    this.filter.Q.value = 1.2;
    this.filter.connect(this.master);

    this.oscA = this.ctx.createOscillator();
    this.oscB = this.ctx.createOscillator();
    this.oscA.type = 'sine';
    this.oscB.type = 'triangle';
    this.oscA.frequency.value = 110;
    this.oscB.frequency.value = 164.8;

    const oscGain = this.ctx.createGain();
    oscGain.gain.value = 0.45;
    this.oscA.connect(oscGain);
    this.oscB.connect(oscGain);
    oscGain.connect(this.filter);

    // Subtle filtered pink-noise architectural room tone
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 1.8;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 260;
    noiseFilter.Q.value = 0.6;
    this.noiseGain = this.ctx.createGain();
    this.noiseGain.gain.value = 0.22;

    noise.connect(noiseFilter);
    noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.master);

    this.oscA.start();
    this.oscB.start();
    noise.start();
  }

  toggle() {
    this._initContext();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.enabled ? 0.09 : 0.0001, now, 0.28);
    return this.enabled;
  }

  setZone(zoneIndex) {
    if (!this.ctx || !this.enabled) return;
    const tone = ZONE_TONES[zoneIndex] || ZONE_TONES[0];
    const now = this.ctx.currentTime;
    this.oscA.frequency.setTargetAtTime(tone.root, now, 0.65);
    this.oscB.frequency.setTargetAtTime(tone.fifth, now, 0.65);
    this.filter.frequency.setTargetAtTime(tone.filter, now, 0.6);
    this.master.gain.setTargetAtTime(tone.vol * 2.0, now, 0.45);
  }

  playChime(freq = 587.33) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
