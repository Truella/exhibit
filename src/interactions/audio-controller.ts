export type AudioPlayer = Pick<HTMLMediaElement, "play" | "pause" | "muted">;

/** Owns one active player. Call play directly from a user gesture. */
export class AudioController {
  private active: AudioPlayer | null = null;
  private muted = false;

  async play(player: AudioPlayer) {
    if (this.active !== player) this.stop();
    this.active = player;
    player.muted = this.muted;
    try {
      await player.play();
    } catch (error) {
      if (this.active === player) this.stop();
      throw error;
    }
    if (this.active !== player) player.pause();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.active) this.active.muted = muted;
  }

  stop() {
    const player = this.active;
    this.active = null;
    player?.pause();
  }
}
