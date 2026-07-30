import { EventBus } from '../core/EventBus';

export class PointerLockManager {
  private canvas: HTMLCanvasElement;
  private _isLocked = false;
  private boundHandleClick: () => void;
  private boundHandleChange: () => void;
  private boundHandleError: (e: Event) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.boundHandleClick = this.handleClick.bind(this);
    this.boundHandleChange = this.handleChange.bind(this);
    this.boundHandleError = this.handleError.bind(this);
  }

  init(): void {
    this.canvas.addEventListener('click', this.boundHandleClick);
    document.addEventListener('pointerlockchange', this.boundHandleChange);
    document.addEventListener('pointerlockerror', this.boundHandleError);
  }

  dispose(): void {
    this.unlock();
    this.canvas.removeEventListener('click', this.boundHandleClick);
    document.removeEventListener('pointerlockchange', this.boundHandleChange);
    document.removeEventListener('pointerlockerror', this.boundHandleError);
  }

  lock(): void {
    if (this._isLocked) return;
    this.canvas.requestPointerLock();
  }

  unlock(): void {
    if (!this._isLocked) return;
    document.exitPointerLock();
  }

  get isLocked(): boolean {
    return this._isLocked;
  }

  private handleClick(): void {
    this.lock();
  }

  private handleChange(): void {
    this._isLocked = document.pointerLockElement === this.canvas;

    if (this._isLocked) {
      console.log('[PointerLock] Locked');
      EventBus.getInstance().emit('pointerlock:locked', undefined);
    } else {
      console.log('[PointerLock] Unlocked');
      EventBus.getInstance().emit('pointerlock:unlocked', undefined);
    }
  }

  private handleError(_e: Event): void {
    console.log('[PointerLock] Error');
    EventBus.getInstance().emit('pointerlock:error', {
      message: 'Pointer lock request was denied',
    });
  }
}
