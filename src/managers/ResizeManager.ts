import { EventBus } from '../core/EventBus';

export class ResizeManager {
  private static instance: ResizeManager;
  private initialized = false;

  static getInstance(): ResizeManager {
    if (!ResizeManager.instance) {
      ResizeManager.instance = new ResizeManager();
    }
    return ResizeManager.instance;
  }

  get width(): number {
    return window.innerWidth;
  }

  get height(): number {
    return window.innerHeight;
  }

  get aspect(): number {
    return window.innerWidth / window.innerHeight;
  }

  init(): void {
    if (this.initialized) return;
    this.initialized = true;

    window.addEventListener('resize', this.handleResize);

    EventBus.getInstance().emit('resize', {
      width: this.width,
      height: this.height,
    });
  }

  dispose(): void {
    if (!this.initialized) return;
    this.initialized = false;
    window.removeEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    EventBus.getInstance().emit('resize', {
      width: this.width,
      height: this.height,
    });
  };
}
