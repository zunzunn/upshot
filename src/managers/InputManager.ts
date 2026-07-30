import { EventBus } from '../core/EventBus';

export class InputManager {
  private static instance: InputManager;
  private initialized = false;

  static getInstance(): InputManager {
    if (!InputManager.instance) {
      InputManager.instance = new InputManager();
    }
    return InputManager.instance;
  }

  init(): void {
    if (this.initialized) return;
    this.initialized = true;

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('wheel', this.handleWheel);
  }

  dispose(): void {
    if (!this.initialized) return;
    this.initialized = false;

    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('wheel', this.handleWheel);
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    EventBus.getInstance().emit('keydown', e);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    EventBus.getInstance().emit('keyup', e);
  };

  private handleMouseDown = (e: MouseEvent): void => {
    EventBus.getInstance().emit('mousedown', e);
  };

  private handleMouseUp = (e: MouseEvent): void => {
    EventBus.getInstance().emit('mouseup', e);
  };

  private handleMouseMove = (e: MouseEvent): void => {
    EventBus.getInstance().emit('mousemove', e);
  };

  private handleWheel = (e: WheelEvent): void => {
    EventBus.getInstance().emit('wheel', e);
  };
}
