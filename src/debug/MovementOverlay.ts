import type { IUpdatable, IDisposable } from '../types';
import type { PlayerController } from '../player/PlayerController';

export class MovementOverlay implements IUpdatable, IDisposable {
  private el: HTMLDivElement;
  private lines: HTMLDivElement[] = [];
  private visible = false;
  private frameCount = 0;
  private fpsAccum = 0;
  private currentFps = 0;
  private onKeyDown: (e: KeyboardEvent) => void;

  constructor(private player: PlayerController) {
    this.el = document.createElement('div');
    this.el.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'padding:8px 12px',
      'font-family:monospace',
      'font-size:12px',
      'line-height:1.6',
      'color:#0f0',
      'background:rgba(0,0,0,0.75)',
      'z-index:9999',
      'pointer-events:none',
      'user-select:none',
      'display:none',
    ].join(';');

    for (let i = 0; i < 10; i++) {
      const line = document.createElement('div');
      this.el.appendChild(line);
      this.lines.push(line);
    }

    document.body.appendChild(this.el);

    this.onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'F3') {
        this.visible = !this.visible;
        this.el.style.display = this.visible ? '' : 'none';
      }
    };
    window.addEventListener('keydown', this.onKeyDown);
  }

  update(dt: number, _elapsed: number): void {
    if (!this.visible) return;

    this.frameCount++;
    this.fpsAccum += dt;
    if (this.fpsAccum >= 1) {
      this.currentFps = Math.round(this.frameCount / this.fpsAccum);
      this.frameCount = 0;
      this.fpsAccum = 0;
    }

    const v = this.player.motor.state.velocity;
    const hSpeed = Math.sqrt(v.x * v.x + v.z * v.z);
    const tSpeed = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);

    this.lines[0].textContent = `FPS: ${this.currentFps}`;
    this.lines[1].textContent = `H Speed: ${hSpeed.toFixed(2)}`;
    this.lines[2].textContent = `T Speed: ${tSpeed.toFixed(2)}`;
    this.lines[3].textContent = `V Vel: ${v.y.toFixed(2)}`;
    this.lines[4].textContent = `Sliding: ${this.player.state.isSliding}`;
    this.lines[5].textContent = `Grounded: ${this.player.state.isGrounded}`;
    this.lines[6].textContent = `Sprinting: ${this.player.state.isSprinting}`;
    this.lines[7].textContent = `Bunny Hop: ${this.player.motor.bunnyHopCount}`;
    this.lines[8].textContent = `WallRunning: ${this.player.motor.isWallRunning}`;
    this.lines[9].textContent = `WallRunTimer: ${this.player.motor.wallRunTimer.toFixed(2)}`;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    this.el.remove();
  }
}
