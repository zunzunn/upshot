import { Group, Vector3 } from 'three';
import { Renderer } from './Renderer';
import { GameLoop } from '../core/GameLoop';
import { EventBus } from '../core/EventBus';
import { SceneManager } from '../managers/SceneManager';
import { InputManager } from '../managers/InputManager';
import { ResizeManager } from '../managers/ResizeManager';
import { AssetManager } from '../managers/AssetManager';
import { DebugOverlay } from '../managers/DebugOverlay';
import { MovementOverlay } from '../debug/MovementOverlay';
import { PointerLockManager } from '../managers/PointerLockManager';
import { MouseInputManager } from '../managers/MouseInputManager';
import { CameraController } from './CameraController';
import { InputService } from '../input/InputService';
import { PlayerController } from '../player/PlayerController';
import { CollisionWorld } from '../collision/CollisionWorld';
import { CollisionSolver } from '../collision/CollisionSolver';
import { TrainingArena } from '../scenes/TrainingArena';
import { WeaponManager } from '../weapons/WeaponManager';
import { HitFeedbackManager } from '../managers/HitFeedbackManager';
import { ImpactManager } from '../managers/ImpactManager';
import { ViewModelManager } from '../viewmodel/ViewModelManager';
import { RecoilManager } from '../managers/RecoilManager';
import { ShellManager } from '../managers/ShellManager';
import { EnemyManager } from '../ai/EnemyManager';
import { HUDManager } from '../ui/HUDManager';
import { HeroManager } from '../heroes/HeroManager';

export class Engine {
  private renderer!: Renderer;
  private gameLoop!: GameLoop;
  private debugOverlay!: DebugOverlay;
  private movementOverlay!: MovementOverlay;
  private pointerLock!: PointerLockManager;
  private mouseInput!: MouseInputManager;
  private cameraController!: CameraController;
  private inputService!: InputService;
  private playerController!: PlayerController;
  private weaponManager!: WeaponManager;
  private viewModelManager!: ViewModelManager;
  private hudManager!: HUDManager;
  private collisionWorld!: CollisionWorld;
  private collisionSolver!: CollisionSolver;
  private playerRig!: Group;
  private yawPivot!: Group;
  private pitchPivot!: Group;

  async init(): Promise<void> {
    this.renderer = new Renderer();
    this.renderer.init();

    SceneManager.getInstance();
    InputManager.getInstance().init();
    ResizeManager.getInstance().init();
    AssetManager.getInstance();

    this.pointerLock = new PointerLockManager(this.renderer.domElement);
    this.pointerLock.init();

    this.mouseInput = new MouseInputManager();
    this.mouseInput.init();

    this.inputService = InputService.getInstance();
    this.inputService.init();

    this.weaponManager = new WeaponManager();

    HitFeedbackManager.getInstance().init();
    HitFeedbackManager.getInstance().setCamera(this.renderer.camera);

    const scene = new TrainingArena();
    SceneManager.getInstance().add('arena', scene);
    await SceneManager.getInstance().setActive('arena');

    ShellManager.getInstance().init(this.renderer.camera, scene.threeScene);

    this.playerRig = new Group();
    this.playerRig.userData.isPlayer = true;
    this.yawPivot = new Group();
    this.pitchPivot = new Group();

    this.playerRig.position.set(0, 3, -45);
    this.yawPivot.position.set(0, 1.8, 0);
    this.yawPivot.add(this.pitchPivot);
    this.playerRig.add(this.yawPivot);
    this.pitchPivot.add(this.renderer.camera);
    scene.threeScene.add(this.playerRig);

    const eyePos = new Vector3(0, 4.8, 0);
    const lookTarget = new Vector3(1, 0, 0);
    const dir = new Vector3().copy(lookTarget).sub(eyePos);
    const hDist = Math.sqrt(dir.x * dir.x + dir.z * dir.z);
    const initialYaw = Math.atan2(-dir.x, -dir.z);
    const initialPitch = Math.atan2(dir.y, hDist);

    this.collisionWorld = new CollisionWorld();
    this.collisionWorld.populateFromScene(scene.threeScene);
    this.collisionSolver = new CollisionSolver(this.collisionWorld, 0.3, 1.8);

    EnemyManager.getInstance().spawnEnemy(new Vector3(0, 1, 15), scene.threeScene, this.collisionSolver);

    this.playerController = new PlayerController(
      this.playerRig,
      this.yawPivot,
      this.inputService,
      this.collisionSolver,
      this.renderer.camera,
      scene.threeScene,
      this.weaponManager,
    );
    this.playerController.init();

    this.viewModelManager = new ViewModelManager(this.renderer.camera, this.playerController);
    this.viewModelManager.init();
    this.weaponManager.setViewModelManager(this.viewModelManager);

    this.cameraController = new CameraController(this.yawPivot, this.pitchPivot, this.renderer.camera, this.playerController);
    this.cameraController.init(initialYaw, initialPitch);

    RecoilManager.getInstance().init(this.viewModelManager, this.cameraController);

    this.hudManager = new HUDManager(this.playerController, this.weaponManager);

    this.debugOverlay = new DebugOverlay(this.renderer, this.collisionSolver);
    this.movementOverlay = new MovementOverlay(this.playerController, this.renderer, this.collisionSolver, this.weaponManager);

    this.gameLoop = new GameLoop();
    this.gameLoop.setRenderCallback(() => {
      const active = SceneManager.getInstance().activeScene;
      if (active) {
        this.renderer.render(active.threeScene);
      }
    });

    this.gameLoop.register(this.debugOverlay);
    this.gameLoop.register(this.mouseInput);
    this.gameLoop.register(this.playerController);
    this.gameLoop.register(this.cameraController);
    this.gameLoop.register(this.weaponManager);
    this.gameLoop.register(this.viewModelManager);
    this.gameLoop.register(this.hudManager);
    this.gameLoop.register(HeroManager.getInstance());
    this.gameLoop.register(HitFeedbackManager.getInstance());
    this.gameLoop.register(ImpactManager.getInstance());
    this.gameLoop.register(ShellManager.getInstance());
    this.gameLoop.register(this.movementOverlay);
    this.gameLoop.register(this.inputService);

    EventBus.getInstance().on('tick', ({ deltaTime, elapsedTime }) => {
      SceneManager.getInstance().activeScene?.update(deltaTime, elapsedTime);
      EnemyManager.getInstance().update(deltaTime, elapsedTime, this.playerRig.position, this.playerController);
      RecoilManager.getInstance().update(deltaTime);
    });

    this.gameLoop.start();
  }

  dispose(): void {
    this.gameLoop.stop();
    this.renderer.dispose();
    InputManager.getInstance().dispose();
    ResizeManager.getInstance().dispose();
    AssetManager.getInstance().dispose();
    HitFeedbackManager.getInstance().dispose();
    ImpactManager.getInstance().dispose();
    ShellManager.getInstance().dispose();
    EnemyManager.getInstance().dispose();
    this.viewModelManager.dispose();
    this.debugOverlay.dispose();
    this.movementOverlay.dispose();
    this.pointerLock.dispose();
    this.mouseInput.dispose();
    this.cameraController.dispose();
    this.playerController.dispose();
    this.weaponManager.dispose();
    this.inputService.dispose();
  }
}
