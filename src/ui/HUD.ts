import './styles/hud.css';
import { Crosshair } from './Crosshair';

export class HUD {
  private overlay: HTMLDivElement;
  private crosshair: Crosshair;

  constructor() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'hud-overlay';

    this.crosshair = new Crosshair();
  }

  mount(): void {
    document.body.appendChild(this.overlay);
    this.crosshair.mount(this.overlay);
  }

  unmount(): void {
    this.crosshair.unmount();
    this.overlay.remove();
  }
}
