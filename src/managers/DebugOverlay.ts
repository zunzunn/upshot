import type { IUpdatable } from '../types';
import type { Renderer } from '../engine/Renderer';
import type { CollisionSolver } from '../collision/CollisionSolver';

export class DebugOverlay implements IUpdatable {
  private el: HTMLDivElement;
  private fpsEl: HTMLDivElement;
  private frameTimeEl: HTMLDivElement;
  private rendererEl: HTMLDivElement;
  private wallEl: HTMLDivElement;
  private frameCount = 0;
  private fpsAccum = 0;
  private currentFps = 0;

  constructor(
    private renderer: Renderer,
    private solver: CollisionSolver,
  ) {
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
    ].join(';');

    this.fpsEl = document.createElement('div');
    this.frameTimeEl = document.createElement('div');
    this.rendererEl = document.createElement('div');

    this.wallEl = document.createElement('div');

    this.el.appendChild(this.fpsEl);
    this.el.appendChild(this.frameTimeEl);
    this.el.appendChild(this.rendererEl);
    this.el.appendChild(this.wallEl);
    document.body.appendChild(this.el);
  }

  update(_deltaTime: number, _elapsedTime: number): void {
    const dt = _deltaTime;
    const elapsed = _elapsedTime;

    this.frameCount++;
    this.fpsAccum += dt;

    const frameMs = dt * 1000;

    if (this.fpsAccum >= 1) {
      this.currentFps = Math.round(this.frameCount / this.fpsAccum);
      this.frameCount = 0;
      this.fpsAccum = 0;
    }

    this.fpsEl.textContent = `FPS: ${this.currentFps}`;
    this.frameTimeEl.textContent = `Frame: ${frameMs.toFixed(2)}ms`;

    const info = this.renderer.info;
    const calls = info.render.calls;
    const triangles = info.render.triangles;
    const geometries = info.memory.geometries;
    const textures = info.memory.textures;

    this.rendererEl.textContent =
      `DC: ${calls} | Tri: ${triangles} | Geom: ${geometries} | Tex: ${textures}`;

    const n = this.solver.wallNormal;
    if (this.solver.isTouchingWall) {
      this.wallEl.textContent = `TouchingWall: true | WallNormal: (${n ? n.x.toFixed(2) : '?'}, ${n ? n.y.toFixed(2) : '?'}, ${n ? n.z.toFixed(2) : '?'})`;
    } else {
      this.wallEl.textContent = 'TouchingWall: false';
    }
  }

  dispose(): void {
    this.el.remove();
  }
}
