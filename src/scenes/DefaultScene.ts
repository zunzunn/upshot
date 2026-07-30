import { Color } from 'three';
import { Scene } from './Scene';

export class DefaultScene extends Scene {
  constructor() {
    super();
    this.scene.background = new Color(0x0a0a0a);
  }

  onEnter(): void {
  }

  onExit(): void {
  }

  update(_deltaTime: number, _elapsedTime: number): void {
  }
}
