import type { IUpdatable } from '../types';
import { DeltaTime } from './DeltaTime';
import { EventBus } from './EventBus';

export class GameLoop {
  private running = false;
  private animationFrameId = 0;
  private updatables: IUpdatable[] = [];
  private renderCallback: (() => void) | null = null;

  setRenderCallback(cb: () => void): void {
    this.renderCallback = cb;
  }

  register(updatable: IUpdatable): void {
    this.updatables.push(updatable);
  }

  unregister(updatable: IUpdatable): void {
    const index = this.updatables.indexOf(updatable);
    if (index !== -1) {
      this.updatables.splice(index, 1);
    }
  }

  start(): void {
    if (this.running) return;
    this.running = true;

    const tick = (time: number): void => {
      if (!this.running) return;

      const dt = DeltaTime.getInstance();
      dt.update(time);
      const delta = dt.deltaTime;
      const elapsed = dt.elapsedTime;

      EventBus.getInstance().emit('tick', { deltaTime: delta, elapsedTime: elapsed });

      for (let i = 0; i < this.updatables.length; i++) {
        this.updatables[i].update(delta, elapsed);
      }

      this.renderCallback?.();

      this.animationFrameId = requestAnimationFrame(tick);
    };

    this.animationFrameId = requestAnimationFrame(tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.animationFrameId);
  }

  get isRunning(): boolean {
    return this.running;
  }
}
