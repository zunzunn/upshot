import { Color, GridHelper, AxesHelper, AmbientLight, DirectionalLight, BoxGeometry, MeshStandardMaterial, Mesh, Vector3 } from 'three';
import { Scene } from './Scene';
import { TargetDummy } from '../combat/TargetDummy';

export class MovementPlayground extends Scene {
  readonly dummy: TargetDummy;

  constructor() {
    super();
    this.scene.background = new Color(0x111111);
    this.dummy = new TargetDummy(new Vector3(15, 1.5, 0));

    this.createHelpers();
    this.createLights();
    this.build();
  }

  onEnter(): void {
  }

  onExit(): void {
  }

  update(_deltaTime: number, _elapsedTime: number): void {
  }

  private createHelpers(): void {
    const grid = new GridHelper(200, 100);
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

  private build(): void {
    this.buildGround();
    this.buildSprintLane();
    this.buildBunnyHopLane();
    this.buildWallRunCorridor();
    this.buildGapTest();
    this.dummy.addToScene(this.scene);
  }

  private noCollide(mesh: Mesh): void {
    mesh.userData.noCollide = true;
  }

  private buildGround(): void {
    const mat = new MeshStandardMaterial({ color: 0x555555 });
    const geo = new BoxGeometry(200, 2, 200);
    const mesh = new Mesh(geo, mat);
    mesh.position.set(0, -1, 0);
    this.noCollide(mesh);
    this.scene.add(mesh);
  }

  private buildSprintLane(): void {
    const mat = new MeshStandardMaterial({ color: 0x777777 });
    const geo = new BoxGeometry(80, 0.5, 4);
    const mesh = new Mesh(geo, mat);
    mesh.position.set(40, 0.25, 0);
    this.noCollide(mesh);
    this.scene.add(mesh);
  }

  private buildBunnyHopLane(): void {
    const mat = new MeshStandardMaterial({ color: 0x999999 });
    const geo = new BoxGeometry(2, 0.5, 2);
    const positions = [10, 18, 26, 34, 42];
    for (const z of positions) {
      const mesh = new Mesh(geo, mat);
      mesh.position.set(0, 0.25, z);
      this.noCollide(mesh);
      this.scene.add(mesh);
    }
  }

  private buildWallRunCorridor(): void {
    const mat = new MeshStandardMaterial({ color: 0x444444 });
    const geo = new BoxGeometry(50, 8, 0.5);
    const wall1 = new Mesh(geo, mat);
    wall1.position.set(25, 4, -3);
    this.scene.add(wall1);
    const wall2 = new Mesh(geo, mat);
    wall2.position.set(25, 4, 3);
    this.scene.add(wall2);
  }

  private buildGapTest(): void {
    const mat = new MeshStandardMaterial({ color: 0x6a6a6a });
    const geo = new BoxGeometry(4, 0.5, 4);
    const heights = [0.25, 2.25, 4.25, 6.25];
    const zPositions = [10, 18, 26, 34];
    for (let i = 0; i < heights.length; i++) {
      const mesh = new Mesh(geo, mat);
      mesh.position.set(-30, heights[i], zPositions[i]);
      this.noCollide(mesh);
      this.scene.add(mesh);
    }
  }
}
