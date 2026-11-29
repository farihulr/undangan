import { getSongById, WEDDING_SONGS } from '../registry/songs';
import { MusicTrackId } from '../types/wedding';

export const MUSIC_TRACKS = WEDDING_SONGS;

class AmbientWeddingAudio {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private step = 0;
  private isPlaying = false;
  private currentTrack: MusicTrackId = 'piano-romantis';
  private customUrl: string | undefined = undefined;

  private playTone(freq: number, waveType: OscillatorType) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 2.5);
  }

  public start(track: MusicTrackId, customAudioUrl?: string) {
    this.stop();
    this.currentTrack = track;
    this.customUrl = customAudioUrl?.trim() || undefined;

    const song = getSongById(track);
    const activeAudioUrl = this.customUrl || song.audioUrl;

    if (activeAudioUrl) {
      try {
        const audio = new Audio(activeAudioUrl);
        audio.loop = true;
        audio.volume = 0.5;
        void audio.play();
        this.htmlAudio = audio;
        this.isPlaying = true;
        return;
      } catch {
        // Fall back to synthesized Web Audio if external URL fails
      }
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.isPlaying = true;
    const trigger = () => {
      if (!this.isPlaying) return;
      const activeSong = getSongById(this.currentTrack);
      const freq = activeSong.notes[this.step % activeSong.notes.length];
      this.playTone(freq, activeSong.waveType);
      this.step += 1;
    };

    trigger();
    this.timer = window.setInterval(trigger, song.tempoMs);
  }

  public setTrack(track: MusicTrackId, customAudioUrl?: string) {
    const changed = this.currentTrack !== track || this.customUrl !== (customAudioUrl?.trim() || undefined);
    this.currentTrack = track;
    this.customUrl = customAudioUrl?.trim() || undefined;
    if (this.isPlaying && changed) {
      this.start(track, customAudioUrl);
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.currentTime = 0;
      this.htmlAudio = null;
    }
  }

  public getPlaying() {
    return this.isPlaying;
  }
}

export const weddingAudio = new AmbientWeddingAudio();
