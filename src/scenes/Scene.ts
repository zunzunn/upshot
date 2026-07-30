import { Scene as ThreeScene } from 'three';

export abstract class Scene {
  protected scene: ThreeScene;

  constructor() {
    this.scene = new ThreeScene();
  }

  abstract onEnter(): void;
  abstract onExit(): void;
  abstract update(deltaTime: number, elapsedTime: number): void;

  get threeScene(): ThreeScene {
    return this.scene;
  }
}
