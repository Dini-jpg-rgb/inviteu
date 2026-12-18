// Wedding Audio Player supporting both MP3 audio files and Web Audio API synthesizer fallback
class WeddingAudioPlayer {
  private audioElement: HTMLAudioElement | null = null;
  private currentSrc: string | null = null;
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private timer: number | null = null;
  private noteIndex: number = 0;
  private useSynthFallback: boolean = false;

  // Gentle romantic melody in F Major / D Minor for fallback
  private chords = [
    [174.61, 261.63, 329.63, 349.23, 440.00, 523.25], // Fmaj9
    [146.83, 220.00, 293.66, 349.23, 440.00, 523.25], // Dm9
    [116.54, 233.08, 293.66, 349.23, 440.00, 466.16], // Bbmaj7
    [130.81, 261.63, 329.63, 392.00, 523.25, 587.33], // Cadd9
    [110.00, 220.00, 261.63, 329.63, 392.00, 440.00], // Am7
    [146.83, 220.00, 261.63, 349.23, 440.00, 523.25], // Dm7
    [98.00, 196.00, 293.66, 349.23, 392.00, 440.00],  // Gm7
    [130.81, 196.00, 261.63, 349.23, 392.00, 523.25], // C7sus
  ];

  public setTrack(src: string) {
    if (this.currentSrc === src && this.audioElement) return;
    this.currentSrc = src;
    this.useSynthFallback = false;

    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement = null;
    }

    try {
      this.audioElement = new Audio(src);
      this.audioElement.preload = 'auto';
      this.audioElement.loop = true;
      this.audioElement.volume = 0.85;

      // Explicit ended-event safety net so short tracks always restart seamlessly across all browsers
      this.audioElement.addEventListener('ended', () => {
        if (this.isPlaying && this.audioElement) {
          this.audioElement.currentTime = 0;
          this.audioElement.play().catch(() => {});
        }
      });

      this.audioElement.addEventListener('error', (e) => {
        console.warn('Audio file error:', e);
        if (this.currentSrc && this.currentSrc.includes('.m4a') && !this.useSynthFallback) {
          const fallbackSrc = this.currentSrc.replace('.m4a', '.mp3');
          console.log('Trying audio fallback:', fallbackSrc);
          this.setTrack(fallbackSrc);
          if (this.isPlaying) this.audioElement?.play().catch(() => {});
          return;
        }
        this.useSynthFallback = true;
        if (this.isPlaying) {
          this.playSynth();
        }
      });
    } catch (e) {
      console.warn('Could not initialize audio element:', e);
      this.useSynthFallback = true;
    }
  }

  public play(src?: string, startTime: number = 0) {
    if (src && src !== this.currentSrc) {
      this.setTrack(src);
    } else if (!this.audioElement && src) {
      this.setTrack(src);
    }

    this.isPlaying = true;

    // Try HTML5 Audio element first if source exists and not failed
    if (this.audioElement && !this.useSynthFallback) {
      if (startTime > 0 && this.audioElement.currentTime === 0) {
        this.audioElement.currentTime = startTime;
      }

      const playPromise = this.audioElement.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Auto-play blocked or audio load error:', err);
          // If browser policy blocks or file is missing, try fallback
          this.playSynth();
        });
      }
      return;
    }

    // Otherwise play romantic synthesizer melody
    this.playSynth();
  }

  public pause() {
    this.isPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
    }
    if (this.timer) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  public stop() {
    this.pause();
    if (this.audioElement) {
      try {
        this.audioElement.currentTime = 0;
      } catch {}
    }
  }

  public toggle(src?: string): boolean {
    if (this.isPlaying) {
      this.pause();
      return false;
    } else {
      this.play(src);
      return true;
    }
  }

  public getStatus(): boolean {
    return this.isPlaying;
  }

  // Fallback Web Audio Synthesizer
  private initSynth() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private playSynth() {
    this.initSynth();
    this.noteIndex = 0;
    this.scheduleNextNote();
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal: number = 0.08) {
    if (!this.ctx || !this.isPlaying) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(gainVal, this.ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(gainVal * 0.4, this.ctx.currentTime + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime);
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // AudioContext interrupted
    }
  }

  private scheduleNextNote() {
    if (!this.isPlaying || !this.ctx) return;

    const currentChordIndex = Math.floor(this.noteIndex / 6) % this.chords.length;
    const noteInChord = this.noteIndex % 6;
    const chord = this.chords[currentChordIndex];

    const freq = chord[noteInChord];
    this.playTone(freq, 1.8, 'sine', noteInChord === 0 ? 0.12 : 0.07);

    if (noteInChord === 0) {
      this.playTone(chord[0] / 2, 2.5, 'triangle', 0.09);
    }

    this.noteIndex++;
    this.timer = window.setTimeout(() => {
      this.scheduleNextNote();
    }, 280);
  }
}

export const weddingAudio = new WeddingAudioPlayer();
