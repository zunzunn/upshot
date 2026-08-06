import { EventBus } from '../core/EventBus';
import type { IUpdatable, IDisposable } from '../types';

export class MouseInputManager implements IUpdatable, IDisposable {
  private deltaX = 0;
  private deltaY = 0;
  private locked = false;

  private handleMouseMove = (e: MouseEvent): void => {
    if (!this.locked) return;
    this.deltaX += e.movementX;
    this.deltaY += e.movementY;
  };

  private onLocked = (): void => {
    this.locked = true;
  };

  private onUnlocked = (): void => {
    this.locked = false;
    this.deltaX = 0;
    this.deltaY = 0;
  };

  private handleWheel = (e: WheelEvent): void => {
    EventBus.getInstance().emit('mouse:wheel', { deltaY: e.deltaY });
  };

  init(): void {
    document.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('wheel', this.handleWheel);
    EventBus.getInstance().on('pointerlock:locked', this.onLocked);
    EventBus.getInstance().on('pointerlock:unlocked', this.onUnlocked);
  }

  dispose(): void {
    document.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('wheel', this.handleWheel);
    EventBus.getInstance().off('pointerlock:locked', this.onLocked);
    EventBus.getInstance().off('pointerlock:unlocked', this.onUnlocked);
    this.deltaX = 0;
    this.deltaY = 0;
    this.locked = false;
  }

  getDeltaX(): number {
    return this.deltaX;
  }

  getDeltaY(): number {
    return this.deltaY;
  }

  getDelta(): { deltaX: number; deltaY: number } {
    return { deltaX: this.deltaX, deltaY: this.deltaY };
  }

  update(_deltaTime: number, _elapsedTime: number): void {
    if (this.deltaX !== 0 || this.deltaY !== 0) {
      if (this.locked) {
        console.log(`Mouse ΔX: ${this.deltaX}\nMouse ΔY: ${this.deltaY}`);
        EventBus.getInstance().emit('mouse:moved', {
          deltaX: this.deltaX,
          deltaY: this.deltaY,
        });
      }
      this.deltaX = 0;
      this.deltaY = 0;
    }
  }
}
