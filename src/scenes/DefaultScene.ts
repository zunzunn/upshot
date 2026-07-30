import { Color, GridHelper, AxesHelper, AmbientLight, DirectionalLight, BoxGeometry, MeshStandardMaterial, Mesh } from 'three';
import { Scene } from './Scene';

export class DefaultScene extends Scene {
  constructor() {
    super();
    this.scene.background = new Color(0x111111);

    this.createHelpers();
    this.createLights();
    this.createDebugGeometry();
  }

  onEnter(): void {
  }

  onExit(): void {
  }

  update(_deltaTime: number, _elapsedTime: number): void {
  }

  private createHelpers(): void {
    const grid = new GridHelper(100, 100);
    this.scene.add(grid);

    const axes = new AxesHelper(5);
    this.scene.add(axes);
  }

  private createLights(): void {
    const ambient = new AmbientLight(0xffffff, 0.4);
    this.scene.add(ambient);

    const directional = new DirectionalLight(0xffffff, 1);
    directional.position.set(10, 20, 10);
    this.scene.add(directional);
  }

  private createDebugGeometry(): void {
    const geometry = new BoxGeometry(1, 1, 1);
    const material = new MeshStandardMaterial({ color: 0x44aaff });

    const positions: [number, number, number][] = [
      [0, 0.5, 0],
      [5, 0.5, 5],
      [-5, 0.5, 5],
      [5, 0.5, -5],
      [-5, 0.5, -5],
    ];

    for (const pos of positions) {
      const cube = new Mesh(geometry, material);
      cube.position.set(pos[0], pos[1], pos[2]);
      this.scene.add(cube);
    }
  }
}
