import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  GridHelper,
  Mesh,
  MeshStandardMaterial,
  Vector3,
} from 'three';
import { Scene } from './Scene';
import { TargetDummy } from '../combat/TargetDummy';

interface MovingTarget {
  dummy: TargetDummy;
  startPos: Vector3;
  endPos: Vector3;
  speed: number;
  progress: number;
  direction: number;
}

export class TrainingArena extends Scene {
  readonly dummies: TargetDummy[] = [];
  private movingTargets: MovingTarget[] = [];
  private onKeyDownHandler: (e: KeyboardEvent) => void;

  constructor() {
    super();
    this.scene.background = new Color(0x1a1a1a);

    this.createHelpers();
    this.createLights();
    this.buildGeometry();
    this.spawnTargets();

    this.onKeyDownHandler = (e: KeyboardEvent) => {
      if (e.code === 'F5') {
        e.preventDefault();
        this.resetTargets();
      }
    };
    window.addEventListener('keydown', this.onKeyDownHandler);
  }

  onEnter(): void {}
  onExit(): void {}

  update(dt: number, _elapsedTime: number): void {
    // Update moving target dummies
    for (const item of this.movingTargets) {
      if (item.dummy.isDead()) continue;

      item.progress += dt * item.speed * item.direction;
      if (item.progress >= 1) {
        item.progress = 1;
        item.direction = -1;
      } else if (item.progress <= 0) {
        item.progress = 0;
        item.direction = 1;
      }

      item.dummy.mesh.position.lerpVectors(item.startPos, item.endPos, item.progress);
    }
  }

  resetTargets(): void {
    console.log('[TrainingArena] Resetting all 10 Target Dummies via F5...');
    for (const dummy of this.dummies) {
      dummy.health.currentHealth = dummy.health.maxHealth;
      dummy.mesh.visible = true;
      dummy.mesh.userData.noCollide = false;
      if (!dummy.mesh.parent) {
        this.scene.add(dummy.mesh);
      }
    }
  }

  private createHelpers(): void {
    const grid = new GridHelper(120, 60, 0x444444, 0x222222);
    grid.position.y = 0.01;
    this.scene.add(grid);
  }

  private createLights(): void {
    const ambient = new AmbientLight(0xffffff, 0.5);
    this.scene.add(ambient);

    const dirLight1 = new DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(30, 50, 20);
    this.scene.add(dirLight1);

    const dirLight2 = new DirectionalLight(0x88aaff, 0.4);
    dirLight2.position.set(-30, 30, -20);
    this.scene.add(dirLight2);
  }

  private noCollide(mesh: Mesh): void {
    mesh.userData.noCollide = true;
  }

  private buildGeometry(): void {
    const matGround = new MeshStandardMaterial({ color: 0x444444, roughness: 0.8 });
    const matWall = new MeshStandardMaterial({ color: 0x333333, roughness: 0.7 });
    const matPlat = new MeshStandardMaterial({ color: 0x555555, roughness: 0.5 });
    const matRamp = new MeshStandardMaterial({ color: 0x666666, roughness: 0.5 });
    const matPillar = new MeshStandardMaterial({ color: 0x777777, roughness: 0.4 });

    // 1. Ground (120 x 120)
    const groundGeo = new BoxGeometry(120, 2, 120);
    const ground = new Mesh(groundGeo, matGround);
    ground.position.set(0, -1, 0);
    this.noCollide(ground);
    this.scene.add(ground);

    // 2. Perimeter Enclosure Walls (Height 12m)
    const wallGeoZ = new BoxGeometry(2, 12, 120);
    const wallGeoX = new BoxGeometry(120, 12, 2);

    const wallWest = new Mesh(wallGeoZ, matWall);
    wallWest.position.set(-60, 6, 0);
    this.scene.add(wallWest);

    const wallEast = new Mesh(wallGeoZ, matWall);
    wallEast.position.set(60, 6, 0);
    this.scene.add(wallEast);

    const wallNorth = new Mesh(wallGeoX, matWall);
    wallNorth.position.set(0, 6, 60);
    this.scene.add(wallNorth);

    const wallSouth = new Mesh(wallGeoX, matWall);
    wallSouth.position.set(0, 6, -60);
    this.scene.add(wallSouth);

    // 3. Wall Running Corridor (West side)
    const wrGeo = new BoxGeometry(40, 8, 0.5);
    const wrWall1 = new Mesh(wrGeo, matWall);
    wrWall1.position.set(-42, 4, -10);
    this.scene.add(wrWall1);

    const wrWall2 = new Mesh(wrGeo, matWall);
    wrWall2.position.set(-42, 4, -4);
    this.scene.add(wrWall2);

    // 4. Slide Tunnel (Central-left)
    const tunnelRoofGeo = new BoxGeometry(12, 0.4, 20);
    const tunnelRoof = new Mesh(tunnelRoofGeo, matPlat);
    tunnelRoof.position.set(-15, 1.4, 0);
    this.scene.add(tunnelRoof);

    // 5. Elevated Platforms & Stairs/Ramps
    // Platform A (Height 4m)
    const platAGeo = new BoxGeometry(20, 4, 20);
    const platA = new Mesh(platAGeo, matPlat);
    platA.position.set(-25, 2, 25);
    this.scene.add(platA);

    // Ramp leading to Platform A
    const rampGeo = new BoxGeometry(8, 0.4, 25);
    const ramp = new Mesh(rampGeo, matRamp);
    ramp.position.set(-25, 2, 2.5);
    ramp.rotation.x = -0.16;
    this.scene.add(ramp);

    // Platform B (Height 8m)
    const platBGeo = new BoxGeometry(24, 8, 24);
    const platB = new Mesh(platBGeo, matPlat);
    platB.position.set(25, 4, 25);
    this.scene.add(platB);

    // Stairs to Platform B
    for (let i = 1; i <= 8; i++) {
      const stepGeo = new BoxGeometry(8, 1, 3);
      const step = new Mesh(stepGeo, matPlat);
      step.position.set(25, i - 0.5, 13 - i * 2.5);
      this.scene.add(step);
    }

    // 6. Grapple Anchors / High Pillars
    const pillar1Geo = new BoxGeometry(3, 10, 3);
    const pillar1 = new Mesh(pillar1Geo, matPillar);
    pillar1.position.set(0, 5, 40);
    this.scene.add(pillar1);

    const pillar2Geo = new BoxGeometry(3, 12, 3);
    const pillar2 = new Mesh(pillar2Geo, matPillar);
    pillar2.position.set(35, 6, -15);
    this.scene.add(pillar2);

    const floatingAnchorGeo = new BoxGeometry(2, 2, 2);
    const floatingAnchor = new Mesh(floatingAnchorGeo, matPillar);
    floatingAnchor.position.set(0, 14, 10);
    this.scene.add(floatingAnchor);

    // 7. Dash Testing Lane
    const laneMarkGeo = new BoxGeometry(0.5, 0.2, 80);
    const laneMark = new Mesh(laneMarkGeo, matRamp);
    laneMark.position.set(15, 0.1, 0);
    this.noCollide(laneMark);
    this.scene.add(laneMark);
  }

  private spawnTargets(): void {
    const targetConfigs = [
      // Stationary Targets (6)
      { pos: new Vector3(0, 1.5, 10), move: false },
      { pos: new Vector3(-10, 1.5, 25), move: false },
      { pos: new Vector3(10, 1.5, 40), move: false },
      { pos: new Vector3(-25, 5.5, 25), move: false },
      { pos: new Vector3(25, 9.5, 25), move: false },
      { pos: new Vector3(0, 11.5, 40), move: false },

      // Moving Targets (4)
      { pos: new Vector3(-5, 1.5, 18), move: true, delta: new Vector3(10, 0, 0), speed: 0.4 },
      { pos: new Vector3(5, 1.5, 32), move: true, delta: new Vector3(12, 0, 0), speed: 0.3 },
      { pos: new Vector3(-25, 5.5, 32), move: true, delta: new Vector3(0, 0, 8), speed: 0.5 },
      { pos: new Vector3(25, 9.5, 18), move: true, delta: new Vector3(0, 0, 10), speed: 0.4 },
    ];

    for (let i = 0; i < targetConfigs.length; i++) {
      const cfg = targetConfigs[i];
      const dummy = new TargetDummy(cfg.pos, 100);
      dummy.mesh.name = `TargetDummy_${i + 1}`;
      dummy.addToScene(this.scene);
      this.dummies.push(dummy);

      if (cfg.move && cfg.delta) {
        const startPos = cfg.pos.clone();
        const endPos = cfg.pos.clone().add(cfg.delta);
        this.movingTargets.push({
          dummy,
          startPos,
          endPos,
          speed: cfg.speed || 0.4,
          progress: 0,
          direction: 1,
        });
      }
    }
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDownHandler);
  }
}
