import type { IUpdatable, IDisposable } from '../types';
import type { Action } from './InputActions';
import { DefaultBindings, type BindingMap } from './InputBindings';

export class InputService implements IUpdatable, IDisposable {
  private static instance: InputService;
  private bindings: BindingMap = DefaultBindings;
  private pressed = new Set<string>();
  private justPressed = new Set<string>();
  private justReleased = new Set<string>();
  private initialized = false;

  static getInstance(): InputService {
    if (!InputService.instance) {
      InputService.instance = new InputService();
    }
    return InputService.instance;
  }

  init(bindings?: BindingMap): void {
    if (this.initialized) return;
    this.initialized = true;

    if (bindings) {
      this.bindings = bindings;
    }

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('contextmenu', this.onContextMenu);
  }

  dispose(): void {
    if (!this.initialized) return;
    this.initialized = false;

    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('contextmenu', this.onContextMenu);

    this.pressed.clear();
    this.justPressed.clear();
    this.justReleased.clear();
  }

  private onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  isActionPressed(action: Action): boolean {
    return this.pressed.has(this.bindings[action]);
  }

  wasActionPressed(action: Action): boolean {
    return this.justPressed.has(this.bindings[action]);
  }

  wasActionReleased(action: Action): boolean {
    return this.justReleased.has(this.bindings[action]);
  }

  update(_deltaTime: number, _elapsedTime: number): void {
    this.justPressed.clear();
    this.justReleased.clear();
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.pressed.has(e.code)) {
      this.justPressed.add(e.code);
    }
    this.pressed.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.pressed.delete(e.code);
    this.justReleased.add(e.code);
  };

  private onMouseDown = (e: MouseEvent): void => {
    const code = `Mouse${e.button}`;
    if (!this.pressed.has(code)) {
      this.justPressed.add(code);
    }
    this.pressed.add(code);
  };

  private onMouseUp = (e: MouseEvent): void => {
    const code = `Mouse${e.button}`;
    this.pressed.delete(code);
    this.justReleased.add(code);
  };
}
