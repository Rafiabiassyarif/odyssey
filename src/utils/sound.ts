// Lightweight Web Audio API sound effects synthesizer for RPG feedback
import { audioSettings } from './audioSettings';

class SoundEngine {
  private ctx: AudioContext | null = null;

  constructor() {
    audioSettings.onStopAll(() => {
      this.suspendContext();
    });
  }

  public get muted(): boolean {
    return audioSettings.get().muted;
  }

  public set muted(val: boolean) {
    const nextMuted = Boolean(val);
    if (audioSettings.get().muted !== nextMuted) {
      audioSettings.update({ muted: nextMuted });
    }
  }

  public suspendContext() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  private getContext(): AudioContext | null {
    if (audioSettings.getEffectiveSfxVolume() <= 0.001 || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    const sfxScale = audioSettings.getEffectiveSfxVolume();
    if (sfxScale <= 0.001) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const scaledVol = Math.max(0.002, volume * sfxScale);
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(scaledVol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.playTone(540, 0.07, 'triangle', 0.08, 0, 660);
  }

  step() {
    this.playTone(170, 0.045, 'triangle', 0.04, 0, 120);
  }

  chestOpen() {
    this.playTone(523.25, 0.12, 'triangle', 0.11, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.11, 0.09);
    this.playTone(783.99, 0.14, 'triangle', 0.12, 0.18);
    this.playTone(1046.5, 0.28, 'sine', 0.14, 0.27);
  }

  attackHit() {
    this.playTone(320, 0.12, 'sawtooth', 0.11, 0, 95);
    this.playTone(640, 0.1, 'square', 0.07, 0.05, 880);
  }

  criticalHit() {
    this.playTone(440, 0.14, 'sawtooth', 0.13, 0, 140);
    this.playTone(783.99, 0.14, 'triangle', 0.13, 0.06);
    this.playTone(1174.66, 0.25, 'sine', 0.14, 0.13);
  }

  ultimateBlast() {
    this.playTone(220, 0.25, 'sawtooth', 0.14, 0, 660);
    this.playTone(523.25, 0.16, 'triangle', 0.13, 0.12);
    this.playTone(659.25, 0.16, 'triangle', 0.13, 0.22);
    this.playTone(1046.5, 0.4, 'sine', 0.16, 0.32, 1318.5);
  }

  wrongAnswer() {
    this.playTone(220, 0.18, 'sawtooth', 0.1, 0, 140);
    this.playTone(165, 0.24, 'sawtooth', 0.1, 0.14, 110);
  }

  heal() {
    this.playTone(440, 0.14, 'sine', 0.1, 0);
    this.playTone(554.37, 0.14, 'sine', 0.1, 0.1);
    this.playTone(659.25, 0.22, 'sine', 0.12, 0.2);
  }

  checkpoint() {
    // Resonant celestial crystal light-pillar chime
    this.playTone(523.25, 0.22, 'sine', 0.11, 0);
    this.playTone(783.99, 0.24, 'triangle', 0.1, 0.08);
    this.playTone(987.77, 0.28, 'sine', 0.11, 0.16);
    this.playTone(1174.66, 0.36, 'sine', 0.12, 0.24);
    this.playTone(1567.98, 0.52, 'sine', 0.13, 0.34);
  }

  itemSparkle(kind: 'gold' | 'hp' | 'sp' | 'atk') {
    if (kind === 'hp') {
      this.heal();
    } else if (kind === 'sp') {
      this.playTone(587.33, 0.11, 'triangle', 0.1, 0, 880);
      this.playTone(880, 0.14, 'sine', 0.11, 0.08, 1318.5);
      this.playTone(1318.5, 0.24, 'sine', 0.11, 0.17);
    } else if (kind === 'atk') {
      this.playTone(330, 0.11, 'sawtooth', 0.09, 0, 494);
      this.playTone(659.25, 0.18, 'triangle', 0.12, 0.09, 987.77);
    } else {
      this.chestOpen();
    }
  }

  skirmishWin() {
    this.playTone(587.33, 0.11, 'triangle', 0.11, 0);
    this.playTone(739.99, 0.12, 'triangle', 0.11, 0.09);
    this.playTone(880, 0.14, 'triangle', 0.12, 0.18);
    this.playTone(1174.66, 0.34, 'sine', 0.13, 0.27);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === 4 ? 0.55 : 0.15, 'triangle', 0.13, idx * 0.1);
    });
  }

  defeat() {
    this.playTone(392, 0.2, 'triangle', 0.1, 0);
    this.playTone(349.23, 0.2, 'triangle', 0.1, 0.18);
    this.playTone(293.66, 0.35, 'sine', 0.1, 0.36);
  }

  /** Subtle JRPG dialogue syllable blip tailored by speaker role & gender */
  voiceBlip(
    role: 'hero' | 'friend' | 'mentor' | 'guide' | 'chef' | 'enemy' | 'boss' | 'narrator' = 'mentor',
    gender?: 'male' | 'female'
  ) {
    const baseMap: Record<typeof role, { freq: number; wave: OscillatorType; vol: number }> = {
      hero: { freq: 480, wave: 'triangle', vol: 0.03 },
      friend: { freq: 520, wave: 'sine', vol: 0.032 },
      mentor: { freq: 350, wave: 'triangle', vol: 0.03 },
      guide: { freq: 390, wave: 'sine', vol: 0.03 },
      chef: { freq: 300, wave: 'triangle', vol: 0.032 },
      enemy: { freq: 210, wave: 'sawtooth', vol: 0.028 },
      boss: { freq: 145, wave: 'sawtooth', vol: 0.036 },
      narrator: { freq: 400, wave: 'sine', vol: 0.025 },
    };
    const cfg = baseMap[role];
    const genderMult = gender === 'female' ? 1.24 : gender === 'male' ? 0.84 : 1;
    const jitter = (Math.random() - 0.5) * 44;
    const baseFreq = cfg.freq * genderMult;
    this.playTone(baseFreq + jitter, 0.045, cfg.wave, cfg.vol, 0, baseFreq + jitter * 1.15);
  }

  /** Expressive musical emotion cues for friend/enemy emotional interactions */
  emotionStinger(
    emotion: 'happy' | 'warm' | 'excited' | 'proud' | 'worried' | 'sad' | 'angry' | 'surprised' | 'bonded' | 'intimidated'
  ) {
    switch (emotion) {
      case 'happy':
      case 'warm':
        this.playTone(523.25, 0.1, 'sine', 0.09, 0);
        this.playTone(659.25, 0.12, 'sine', 0.09, 0.08);
        this.playTone(783.99, 0.18, 'triangle', 0.1, 0.16);
        break;
      case 'excited':
      case 'proud':
        this.playTone(587.33, 0.09, 'triangle', 0.1, 0);
        this.playTone(739.99, 0.09, 'triangle', 0.1, 0.07);
        this.playTone(880, 0.12, 'triangle', 0.11, 0.14);
        this.playTone(1174.66, 0.24, 'sine', 0.12, 0.22);
        break;
      case 'bonded':
        this.playTone(523.25, 0.16, 'sine', 0.1, 0);
        this.playTone(659.25, 0.16, 'sine', 0.1, 0.07);
        this.playTone(783.99, 0.18, 'sine', 0.1, 0.14);
        this.playTone(1046.5, 0.34, 'triangle', 0.12, 0.22);
        this.playTone(1318.5, 0.4, 'sine', 0.1, 0.3);
        break;
      case 'worried':
      case 'sad':
        this.playTone(415.3, 0.16, 'sine', 0.08, 0);
        this.playTone(369.99, 0.18, 'sine', 0.08, 0.13);
        this.playTone(311.13, 0.28, 'sine', 0.07, 0.27);
        break;
      case 'angry':
        this.playTone(185, 0.14, 'sawtooth', 0.1, 0, 145);
        this.playTone(146.83, 0.22, 'sawtooth', 0.1, 0.1, 110);
        break;
      case 'surprised':
        this.playTone(440, 0.07, 'triangle', 0.09, 0, 880);
        this.playTone(880, 0.12, 'sine', 0.08, 0.07, 1046.5);
        break;
      case 'intimidated':
        this.playTone(330, 0.12, 'triangle', 0.09, 0, 220);
        this.playTone(246.94, 0.18, 'sine', 0.08, 0.1, 174.61);
        break;
    }
  }

  micChime(start: boolean) {
    if (start) {
      this.playTone(587.33, 0.08, 'sine', 0.09, 0, 880);
      this.playTone(880, 0.11, 'sine', 0.09, 0.07);
    } else {
      this.playTone(783.99, 0.08, 'sine', 0.08, 0, 523.25);
    }
  }

  /**
   * Local Web Audio API Acehnese celebratory phrase (gentle rapai-inspired frame-drum pulse
   * with warm traditional pentatonic melody) for completing traditional attire fitting.
   */
  playAcehCelebrationMelody() {
    // Rhythmic soft rapai-style frame drum pulse
    const drumBeats = [0, 0.24, 0.42, 0.66, 0.9, 1.14, 1.32, 1.56, 1.8, 2.04, 2.28, 2.52];
    drumBeats.forEach((t, i) => {
      const isAccent = i % 3 === 0;
      this.playTone(
        isAccent ? 150 : 215,
        isAccent ? 0.12 : 0.08,
        'triangle',
        isAccent ? 0.085 : 0.055,
        t,
        isAccent ? 95 : 155
      );
    });

    // Warm serune-kale-inspired festive pentatonic phrase (D - E - F# - A - B - D)
    const melody: [number, number, number][] = [
      [587.33, 0.22, 0.04], // D5
      [659.25, 0.18, 0.26], // E5
      [739.99, 0.22, 0.44], // F#5
      [880.0, 0.26, 0.68], // A5
      [739.99, 0.18, 0.96], // F#5
      [880.0, 0.22, 1.16], // A5
      [987.77, 0.24, 1.38], // B5
      [1174.66, 0.34, 1.64], // D6
      [987.77, 0.18, 2.0], // B5
      [880.0, 0.22, 2.2], // A5
      [1174.66, 0.56, 2.44], // D6 finale
    ];
    melody.forEach(([freq, dur, delay]) => {
      this.playTone(freq, dur, 'triangle', 0.1, delay);
      this.playTone(freq * 0.5, dur * 0.9, 'sine', 0.045, delay);
    });
  }

  /** Procedural Web Audio filtered noise burst for cooking sizzle & pestle scrape */
  private playNoiseBurst(duration: number, filterFreq: number, q = 1.2, volume = 0.08, delay = 0) {
    const sfxScale = audioSettings.getEffectiveSfxVolume();
    if (sfxScale <= 0.001) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const scaledVol = Math.max(0.002, volume * sfxScale);
    const now = ctx.currentTime + delay;
    const sampleCount = Math.max(256, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(scaledVol, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  /** Step 1: Stone mortar & pestle (ulekan) thud + rhythmic spice grind */
  cookGrind() {
    this.playTone(138, 0.11, 'triangle', 0.12, 0, 82);
    this.playNoiseBurst(0.18, 950, 1.5, 0.065, 0.04);
    this.playTone(155, 0.09, 'triangle', 0.09, 0.19, 96);
    this.playNoiseBurst(0.14, 1150, 1.4, 0.055, 0.22);
  }

  /** Step 2: Hot wok spice & beef sauté sizzle (desis tumisan) */
  cookSizzle() {
    this.playNoiseBurst(0.45, 3200, 0.85, 0.09, 0);
    this.playNoiseBurst(0.32, 4800, 1.1, 0.055, 0.12);
    this.playTone(260, 0.08, 'triangle', 0.04, 0.05, 190);
  }

  /** Step 3: Simmering spiced broth bubbles (air mendidih) */
  cookBoil() {
    const pops = [
      [340, 580, 0.0],
      [410, 690, 0.11],
      [310, 520, 0.22],
      [460, 760, 0.34],
      [380, 640, 0.45],
    ];
    pops.forEach(([f1, f2, d]) => {
      this.playTone(f1, 0.085, 'sine', 0.085, d, f2);
    });
    this.playNoiseBurst(0.36, 1600, 1.2, 0.035, 0.06);
  }

  /** Step 4: Ceramic plate served chime (piring disajikan) */
  cookServe() {
    this.playTone(1318.5, 0.16, 'sine', 0.09, 0);
    this.playTone(1760, 0.22, 'sine', 0.075, 0.06);
    this.playTone(587.33, 0.14, 'triangle', 0.1, 0.14);
    this.playTone(880, 0.28, 'triangle', 0.11, 0.24);
  }

  /** Stage 2 Batak Gondang-inspired resonant drum beat for Tor-tor rhythm interaction */
  playGondangBeat(stepIndex: number, isHit = false) {
    const pitches = [132, 165, 196, 220, 174.6];
    const base = pitches[stepIndex % pitches.length];
    this.playTone(base, 0.16, 'triangle', isHit ? 0.14 : 0.09, 0, base * 0.72);
    this.playTone(base * 2, 0.09, 'sine', isHit ? 0.08 : 0.045, 0.02);
    if (isHit) {
      // Bright ogung / gong shimmer when player taps on beat
      this.playTone(523.25, 0.22, 'sine', 0.075, 0.03);
      this.playTone(783.99, 0.18, 'triangle', 0.055, 0.07);
    }
  }

  /** Stage 4 Palembang Songket weaving loom chime when placing a golden motif */
  playSongketPlace(slotIndex: number) {
    const notes = [523.25, 587.33, 659.25, 783.99, 880];
    const freq = notes[slotIndex % notes.length];
    this.playTone(freq, 0.16, 'triangle', 0.11, 0);
    this.playTone(freq * 1.5, 0.2, 'sine', 0.07, 0.06);
  }

  /** Stage 5 Betawi: flipping the Kerak Telor wok over glowing charcoal embers */
  playPanFlip() {
    this.playNoiseBurst(0.22, 1800, 0.9, 0.085, 0);
    this.playTone(220, 0.14, 'triangle', 0.11, 0.02, 340);
    this.playNoiseBurst(0.28, 3400, 1.1, 0.065, 0.14);
    this.playTone(523.25, 0.14, 'sine', 0.075, 0.18);
  }

  /** Stage 5 Sunda: wooden bamboo Angklung rattle shimmer (Sundanese pentatonic Da-Mi-Na-Ti-La) */
  playAngklungNote(noteIndex: number) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
    const freq = scale[noteIndex % scale.length];
    // Rapid wooden bamboo tremolo bursts characteristic of Angklung
    [0, 0.055, 0.11, 0.165, 0.22].forEach((offset, i) => {
      const vol = 0.095 - i * 0.012;
      this.playTone(freq, 0.075, 'triangle', vol, offset);
      this.playTone(freq * 2, 0.05, 'sine', vol * 0.45, offset + 0.01);
    });
  }

  /** Stage 6 Jawa: gentle warm chime when tracing Batik lines with a canting */
  playBatikStroke(stepIndex: number) {
    const slendro = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = slendro[stepIndex % slendro.length];
    this.playTone(freq, 0.18, 'sine', 0.095, 0);
    this.playTone(freq * 1.5, 0.14, 'triangle', 0.045, 0.04);
  }

  /** Stage 6 Borobudur: resonant stone-and-bronze chime when awakening a relief story panel */
  playReliefChime(panelIndex: number) {
    const notes = [392.0, 440.0, 523.25, 659.25];
    const base = notes[panelIndex % notes.length];
    this.playTone(base, 0.34, 'sine', 0.11, 0);
    this.playTone(base * 2, 0.26, 'triangle', 0.055, 0.06);
    this.playTone(base * 1.5, 0.3, 'sine', 0.06, 0.12);
  }

  /** Stage 7 Jawa Timur: cracking hard kluwek shell & swirling black spice into Rawon */
  playKluwekCrack(stageIndex: number) {
    if (stageIndex === 0) {
      this.playNoiseBurst(0.12, 1400, 1.4, 0.1, 0);
      this.playTone(280, 0.09, 'triangle', 0.1, 0.01, 160);
    } else if (stageIndex === 1) {
      this.playTone(392.0, 0.14, 'triangle', 0.095, 0);
      this.playTone(523.25, 0.18, 'sine', 0.085, 0.08);
    } else {
      this.cookBoil();
      this.playTone(659.25, 0.26, 'triangle', 0.09, 0.16);
    }
  }

  /** Stage 8 Bali: shimmering bronze Balinese gamelan / ceng-ceng accent for eye & hand poses */
  playBaliGamelanPose(poseIndex: number) {
    // Pelog-inspired bright Balinese metallophone pair (slightly detuned ombak shimmer!)
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
    const base = notes[poseIndex % notes.length];
    this.playTone(base, 0.28, 'sine', 0.11, 0);
    this.playTone(base * 1.008, 0.28, 'triangle', 0.065, 0.008);
    this.playTone(base * 2, 0.14, 'sine', 0.04, 0.03);
    // Crisp ceng-ceng splash accent
    this.playNoiseBurst(0.08, 5200, 1.8, 0.045, 0.02);
  }

  /** Stage 9 Sasak Lombok: wooden weaving loom shuttle beat (gendang beleq + loom clack) */
  playLoomShuttleBeat(stepIndex: number, isHit = false) {
    const pitches = [150, 185, 220, 196, 165];
    const base = pitches[stepIndex % pitches.length];
    // Warm wooden shuttle clack
    this.playTone(base, 0.12, 'triangle', isHit ? 0.13 : 0.08, 0, base * 0.78);
    this.playNoiseBurst(0.07, 1700, 1.5, isHit ? 0.075 : 0.04, 0.01);
    if (isHit) {
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
      const note = pentatonic[stepIndex % pentatonic.length];
      this.playTone(note, 0.2, 'triangle', 0.095, 0.03);
      this.playTone(note * 1.5, 0.16, 'sine', 0.055, 0.07);
    }
  }

  /** Stage 10 Rote NTT: bright resonant plucked harp string for Sasando (6 strings) */
  playSasandoPluck(stringIndex: number) {
    const strings = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
    const freq = strings[stringIndex % strings.length];
    // Crisp harp pluck attack + warm lontar-leaf resonator decay
    this.playTone(freq, 0.48, 'triangle', 0.12, 0);
    this.playTone(freq * 2, 0.22, 'sine', 0.065, 0.005);
    this.playTone(freq * 3, 0.11, 'sine', 0.03, 0.01);
  }

  /** Stage 11 Pontianak Kalbar: radiant solar chime rising to culmination noon */
  playEquatorSunTick(stageIdx: number) {
    const notes = [440.0, 523.25, 659.25, 880.0];
    const freq = notes[stageIdx % notes.length];
    this.playTone(freq, 0.34, 'sine', 0.11, 0);
    this.playTone(freq * 1.5, 0.24, 'triangle', 0.06, 0.04);
    if (stageIdx >= 2) {
      // Shimmering zenith chord when shadow nearly vanishes at 12:00
      this.playTone(1046.5, 0.42, 'sine', 0.08, 0.08);
    }
  }

  /** Stage 12 Pasar Terapung Banjar: gentle river splash + friendly wooden boat chime */
  playRiverBoatBell(itemIdx: number) {
    const notes = [523.25, 587.33, 659.25, 783.99];
    const freq = notes[itemIdx % notes.length];
    // Gentle river splash
    this.playNoiseBurst(0.08, 1200, 1.2, 0.05, 0);
    // Warm wooden/brass market chime
    this.playTone(freq, 0.26, 'triangle', 0.11, 0.03);
    this.playTone(freq * 1.25, 0.22, 'sine', 0.065, 0.1);
  }

  /** Stage 13 Dayak Kenyah Kaltim: warm resonant plucked Sape lute (5 pentatonic notes) */
  playSapePluck(stringIndex: number) {
    // Classic warm Sape pentatonic tuning (D - E - F# - A - B)
    const notes = [293.66, 329.63, 369.99, 440.0, 493.88];
    const freq = notes[stringIndex % notes.length];
    this.playTone(freq, 0.56, 'triangle', 0.13, 0);
    this.playTone(freq * 2, 0.26, 'sine', 0.06, 0.008);
    // Subtle drone resonance typical of Sape wooden body
    this.playTone(146.83, 0.45, 'sine', 0.045, 0.01);
  }

  /** Stage 14 Bugis-Makassar: Phinisi sail hoist rope & ocean breeze chord */
  playPhinisiSailHoist(stepIdx: number) {
    const notes = [329.63, 392.0, 523.25];
    const freq = notes[stepIdx % notes.length];
    this.playNoiseBurst(0.14, 900, 1.0, 0.055, 0);
    this.playTone(freq, 0.34, 'triangle', 0.11, 0.03);
    this.playTone(freq * 1.5, 0.28, 'sine', 0.06, 0.08);
  }

  /** Stage 15 Tana Toraja: warm wood carving & Pa'ssura pigment brush chime */
  playPassuraPaintStroke(colorIdx: number) {
    const notes = [392.0, 440.0, 493.88, 587.33];
    const freq = notes[colorIdx % notes.length];
    this.playTone(freq, 0.28, 'triangle', 0.11, 0);
    this.playTone(freq * 2, 0.18, 'sine', 0.05, 0.02);
  }

  /** Stage 16 Minahasa Bunaken: gentle crystal water bubble ping */
  playBunakenBubblePing(itemIdx: number) {
    const notes = [523.25, 659.25, 783.99, 987.77];
    const freq = notes[itemIdx % notes.length];
    this.playTone(freq, 0.22, 'sine', 0.11, 0, freq * 1.18);
    this.playTone(freq * 1.5, 0.24, 'sine', 0.055, 0.07);
  }

  /** Stage 17 Maluku: soft glossy Papeda swirl & spice shimmer */
  playPapedaSwirl(stepIdx: number) {
    const notes = [392.0, 440.0, 523.25, 587.33];
    const f = notes[stepIdx % notes.length];
    this.playTone(f, 0.2, 'sine', 0.1, 0, f * 1.12);
    this.playTone(f * 1.5, 0.22, 'triangle', 0.05, 0.06);
  }

  /** Stage 18 Raja Ampat: gentle lagoon paddle & distant Cenderawasih call chime */
  playRajaAmpatBoatChime(itemIdx: number) {
    const notes = [329.63, 440.0, 523.25, 659.25];
    const f = notes[itemIdx % notes.length];
    this.playTone(f, 0.25, 'sine', 0.1, 0);
    this.playTone(f * 1.5, 0.24, 'sine', 0.055, 0.09);
  }

  /** Stage 19 Lembah Baliem: warm resonant Bakar Batu stone & leaf thump */
  playBakarBatuThump(layerIdx: number) {
    const notes = [196.0, 261.63, 329.63, 392.0];
    const f = notes[layerIdx % notes.length];
    this.playTone(f, 0.22, 'triangle', 0.11, 0, f * 0.85);
    this.playTone(f * 2, 0.16, 'sine', 0.045, 0.04);
  }

  /** Stage 20 Papua Selatan: wooden Asmat chisel & Tifa beat */
  playAsmatCarveTap(motifIdx: number) {
    const notes = [220.0, 293.66, 392.0];
    const f = notes[motifIdx % notes.length];
    this.playTone(146.83, 0.16, 'triangle', 0.11, 0, 110);
    this.playTone(f * 1.5, 0.2, 'sine', 0.08, 0.04);
  }

  /** Stage 20 Grand Finale: uplifting Nusantara archipelago chord */
  playNusantaraFinaleChord(islandIdx: number) {
    const scale = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25];
    const base = scale[islandIdx % scale.length];
    this.playTone(base, 0.28, 'triangle', 0.1, 0);
    this.playTone(base * 1.25, 0.28, 'sine', 0.07, 0.04);
    this.playTone(base * 1.5, 0.34, 'sine', 0.06, 0.08);
  }

  /** Regional celebratory melody for completing traditional attire fitting in Stages 1–20 */
  playRegionalCelebrationMelody(stageLevel: number) {
    if (stageLevel === 1) {
      this.playAcehCelebrationMelody();
      return;
    }
    if (stageLevel === 2) {
      // Batak Gondang-inspired rhythmic celebration (C - D - E - G - A - C)
      const beats = [0, 0.24, 0.48, 0.72, 0.96, 1.2, 1.44, 1.68, 1.92, 2.16];
      beats.forEach((t, i) => {
        this.playTone(i % 2 === 0 ? 130.8 : 196, 0.14, 'triangle', 0.09, t, 98);
      });
      const phrase: [number, number, number][] = [
        [523.25, 0.2, 0.04],
        [587.33, 0.2, 0.26],
        [659.25, 0.22, 0.48],
        [783.99, 0.28, 0.72],
        [880.0, 0.22, 1.02],
        [783.99, 0.2, 1.26],
        [1046.5, 0.46, 1.5],
      ];
      phrase.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.1, t);
        this.playTone(f * 0.5, d, 'sine', 0.045, t);
      });
      return;
    }
    if (stageLevel === 3) {
      // Minangkabau Talempong-inspired bright metallophone shimmer (G - A - B - D - E - G)
      const talempong: [number, number, number][] = [
        [392.0, 0.22, 0.0],
        [440.0, 0.18, 0.2],
        [493.88, 0.22, 0.38],
        [587.33, 0.24, 0.6],
        [659.25, 0.22, 0.84],
        [783.99, 0.28, 1.08],
        [659.25, 0.18, 1.38],
        [783.99, 0.48, 1.58],
      ];
      talempong.forEach(([f, d, t]) => {
        this.playTone(f, d, 'sine', 0.11, t);
        this.playTone(f * 2, d * 0.6, 'triangle', 0.04, t + 0.02);
      });
      return;
    }
    if (stageLevel === 4) {
      // Stage 4 Palembang Melayu warm celebratory phrase (E - F# - G# - B - C# - E)
      const palembang: [number, number, number][] = [
        [659.25, 0.22, 0.04],
        [739.99, 0.2, 0.26],
        [830.61, 0.24, 0.48],
        [987.77, 0.28, 0.74],
        [830.61, 0.2, 1.04],
        [987.77, 0.22, 1.26],
        [1318.51, 0.5, 1.52],
      ];
      palembang.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.1, t);
        this.playTone(f * 0.5, d * 0.85, 'sine', 0.045, t);
      });
      return;
    }
    if (stageLevel === 5) {
      // Stage 5 Betawi Gambang Kromong & Sunda Angklung upbeat pentatonic celebration
      const betawiSunda: [number, number, number][] = [
        [523.25, 0.18, 0.0],
        [659.25, 0.18, 0.18],
        [783.99, 0.2, 0.36],
        [880.0, 0.22, 0.56],
        [783.99, 0.18, 0.8],
        [659.25, 0.18, 0.98],
        [1046.5, 0.44, 1.18],
      ];
      betawiSunda.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.105, t);
        this.playTone(f * 2, d * 0.45, 'sine', 0.04, t + 0.02);
      });
      return;
    }
    if (stageLevel === 6) {
      // Stage 6 Jawa Slendro Gamelan serene bronze cadence
      const gamelan: [number, number, number][] = [
        [392.0, 0.28, 0.0],
        [440.0, 0.24, 0.26],
        [523.25, 0.28, 0.52],
        [587.33, 0.3, 0.8],
        [659.25, 0.32, 1.1],
        [783.99, 0.55, 1.42],
      ];
      gamelan.forEach(([f, d, t]) => {
        this.playTone(f, d, 'sine', 0.11, t);
        this.playTone(f * 0.5, d * 1.1, 'sine', 0.05, t);
      });
      return;
    }
    if (stageLevel === 7) {
      // Stage 7 Jawa Timur & Madura lively saron-inspired celebration
      const jatim: [number, number, number][] = [
        [440.0, 0.18, 0.0],
        [523.25, 0.18, 0.18],
        [587.33, 0.2, 0.36],
        [659.25, 0.22, 0.56],
        [783.99, 0.22, 0.78],
        [880.0, 0.46, 1.02],
      ];
      jatim.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.105, t);
        this.playTone(f * 0.5, d * 0.8, 'sine', 0.045, t);
      });
      return;
    }
    if (stageLevel === 8) {
      // Stage 8 Bali shimmering gangsa & ceng-ceng celebratory phrase
      const bali: [number, number, number][] = [
        [523.25, 0.16, 0.0],
        [659.25, 0.16, 0.15],
        [783.99, 0.18, 0.3],
        [1046.5, 0.22, 0.48],
        [880.0, 0.18, 0.72],
        [1046.5, 0.48, 0.92],
      ];
      bali.forEach(([f, d, t]) => {
        this.playTone(f, d, 'sine', 0.105, t);
        this.playTone(f * 1.007, d, 'triangle', 0.055, t + 0.01);
      });
      return;
    }
    if (stageLevel === 9) {
      // Stage 9 Sasak Lombok rhythmic gendang beleq & warm melody
      const drumT = [0, 0.24, 0.48, 0.72, 0.96, 1.2];
      drumT.forEach((t, i) => {
        this.playTone(i % 2 === 0 ? 128 : 184, 0.14, 'triangle', 0.095, t, 96);
      });
      const sasak: [number, number, number][] = [
        [440.0, 0.2, 0.04],
        [523.25, 0.2, 0.26],
        [587.33, 0.22, 0.48],
        [659.25, 0.24, 0.72],
        [783.99, 0.46, 0.98],
      ];
      sasak.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.105, t);
        this.playTone(f * 0.5, d * 0.9, 'sine', 0.045, t);
      });
      return;
    }
    if (stageLevel === 10) {
      // Stage 10 NTT bright Sasando harp arpeggio celebration
      const sasando: [number, number, number][] = [
        [392.0, 0.28, 0.0],
        [440.0, 0.26, 0.14],
        [523.25, 0.28, 0.28],
        [587.33, 0.28, 0.42],
        [659.25, 0.3, 0.56],
        [783.99, 0.34, 0.72],
        [1046.5, 0.54, 0.9],
      ];
      sasando.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.11, t);
        this.playTone(f * 2, d * 0.5, 'sine', 0.045, t + 0.01);
      });
      return;
    }
    if (stageLevel === 11) {
      // Stage 11 Dayak Kalbar warm gong & Sape-like celebration
      const kalbar: [number, number, number][] = [
        [329.63, 0.26, 0.0],
        [392.0, 0.24, 0.2],
        [440.0, 0.26, 0.4],
        [523.25, 0.28, 0.62],
        [659.25, 0.5, 0.86],
      ];
      kalbar.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.11, t);
        this.playTone(f * 0.5, d * 1.1, 'sine', 0.055, t);
      });
      return;
    }
    if (stageLevel === 12) {
      // Stage 12 Banjar Kalsel lively Panting-inspired celebration
      const banjar: [number, number, number][] = [
        [392.0, 0.2, 0.0],
        [440.0, 0.2, 0.18],
        [493.88, 0.22, 0.36],
        [587.33, 0.24, 0.56],
        [659.25, 0.24, 0.78],
        [783.99, 0.48, 1.0],
      ];
      banjar.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.105, t);
        this.playTone(f * 2, d * 0.45, 'sine', 0.04, t + 0.01);
      });
      return;
    }
    if (stageLevel === 13) {
      // Stage 13 Dayak Kenyah & Kutai resonant Sape melody celebration
      const sape: [number, number, number][] = [
        [293.66, 0.3, 0.0],
        [369.99, 0.26, 0.2],
        [440.0, 0.28, 0.4],
        [493.88, 0.28, 0.62],
        [587.33, 0.32, 0.84],
        [739.99, 0.52, 1.08],
      ];
      sape.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.115, t);
        this.playTone(146.83, d * 0.9, 'sine', 0.04, t);
      });
      return;
    }
    if (stageLevel === 14) {
      // Stage 14 Bugis-Makassar maritime Pakarena-inspired warm celebration
      const sulSel: [number, number, number][] = [
        [392.0, 0.22, 0.0],
        [493.88, 0.22, 0.2],
        [587.33, 0.24, 0.4],
        [783.99, 0.3, 0.62],
        [659.25, 0.22, 0.92],
        [783.99, 0.5, 1.14],
      ];
      sulSel.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.11, t);
        this.playTone(f * 0.5, d * 0.9, 'sine', 0.05, t);
      });
      return;
    }
    if (stageLevel === 15) {
      // Stage 15 Toraja gentle highland Pa'pelle-inspired flute celebration
      const toraja: [number, number, number][] = [
        [440.0, 0.26, 0.0],
        [523.25, 0.24, 0.24],
        [587.33, 0.26, 0.48],
        [659.25, 0.3, 0.74],
        [880.0, 0.52, 1.04],
      ];
      toraja.forEach(([f, d, t]) => {
        this.playTone(f, d, 'sine', 0.11, t);
        this.playTone(f * 1.5, d * 0.6, 'triangle', 0.04, t + 0.02);
      });
      return;
    }
    if (stageLevel === 16) {
      // Stage 16 Minahasa joyful wooden Kolintang arpeggio celebration
      const kolintang: [number, number, number][] = [
        [523.25, 0.18, 0.0],
        [659.25, 0.18, 0.16],
        [783.99, 0.2, 0.32],
        [659.25, 0.18, 0.52],
        [783.99, 0.2, 0.7],
        [1046.5, 0.5, 0.9],
      ];
      kolintang.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.115, t);
        this.playTone(f * 2, d * 0.45, 'sine', 0.045, t + 0.01);
      });
      return;
    }
    if (stageLevel === 17) {
      // Stage 17 Maluku warm Tifa & Totobuang celebration
      const maluku: [number, number, number][] = [
        [392.0, 0.22, 0.0],
        [493.88, 0.2, 0.2],
        [587.33, 0.22, 0.4],
        [659.25, 0.24, 0.62],
        [783.99, 0.5, 0.88],
      ];
      maluku.forEach(([f, d, t]) => {
        this.playTone(f, d, 'sine', 0.11, t);
        this.playTone(146.83, 0.14, 'triangle', 0.07, t);
      });
      return;
    }
    if (stageLevel === 18) {
      // Stage 18 Raja Ampat gentle sea breeze & Triton shell harmonic celebration
      const rajaAmpat: [number, number, number][] = [
        [349.23, 0.24, 0.0],
        [440.0, 0.22, 0.22],
        [523.25, 0.24, 0.44],
        [659.25, 0.26, 0.68],
        [880.0, 0.52, 0.96],
      ];
      rajaAmpat.forEach(([f, d, t]) => {
        this.playTone(f, d, 'sine', 0.11, t);
        this.playTone(f * 1.5, d * 0.6, 'triangle', 0.045, t + 0.02);
      });
      return;
    }
    if (stageLevel === 19) {
      // Stage 19 Lembah Baliem bright highland Pikon-inspired celebration
      const baliem: [number, number, number][] = [
        [329.63, 0.22, 0.0],
        [392.0, 0.22, 0.2],
        [523.25, 0.24, 0.42],
        [659.25, 0.28, 0.66],
        [783.99, 0.52, 0.94],
      ];
      baliem.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.11, t);
        this.playTone(f * 0.5, d * 0.9, 'sine', 0.05, t);
      });
      return;
    }
    // Stage 20 Merauke & Asmat Grand Tifa Nusantara celebration
    const grandFinale: [number, number, number][] = [
      [392.0, 0.2, 0.0],
      [493.88, 0.2, 0.18],
      [587.33, 0.22, 0.36],
      [783.99, 0.28, 0.56],
      [987.77, 0.26, 0.84],
      [1174.66, 0.58, 1.1],
    ];
    grandFinale.forEach(([f, d, t]) => {
      this.playTone(f, d, 'triangle', 0.115, t);
      this.playTone(130.81, 0.15, 'triangle', 0.07, t);
      this.playTone(f * 1.5, d * 0.45, 'sine', 0.045, t + 0.02);
    });
  }
}

export const soundFx = new SoundEngine();
