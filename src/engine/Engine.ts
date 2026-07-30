import { Renderer } from './Renderer';
import { GameLoop } from '../core/GameLoop';
import { EventBus } from '../core/EventBus';
import { SceneManager } from '../managers/SceneManager';
import { InputManager } from '../managers/InputManager';
import { ResizeManager } from '../managers/ResizeManager';
import { AssetManager } from '../managers/AssetManager';
import { DebugOverlay } from '../managers/DebugOverlay';
import { PointerLockManager } from '../managers/PointerLockManager';
import { MouseInputManager } from '../managers/MouseInputManager';
import { CameraController } from './CameraController';
import { DefaultScene } from '../scenes/DefaultScene';

export class Engine {
  private renderer!: Renderer;
  private gameLoop!: GameLoop;
  private debugOverlay!: DebugOverlay;
  private pointerLock!: PointerLockManager;
  private mouseInput!: MouseInputManager;
  private cameraController!: CameraController;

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

    this.cameraController = new CameraController(this.renderer.camera);
    this.cameraController.init();

    const defaultScene = new DefaultScene();
    SceneManager.getInstance().add('default', defaultScene);
    await SceneManager.getInstance().setActive('default');

    this.debugOverlay = new DebugOverlay(this.renderer);

    this.gameLoop = new GameLoop();
    this.gameLoop.setRenderCallback(() => {
      const active = SceneManager.getInstance().activeScene;
      if (active) {
        this.renderer.render(active.threeScene);
      }
    });

    this.gameLoop.register(this.debugOverlay);
    this.gameLoop.register(this.mouseInput);

    EventBus.getInstance().on('tick', ({ deltaTime, elapsedTime }) => {
      SceneManager.getInstance().activeScene?.update(deltaTime, elapsedTime);
    });

    this.gameLoop.start();
  }

  dispose(): void {
    this.gameLoop.stop();
    this.renderer.dispose();
    InputManager.getInstance().dispose();
    ResizeManager.getInstance().dispose();
    AssetManager.getInstance().dispose();
    this.debugOverlay.dispose();
    this.pointerLock.dispose();
    this.mouseInput.dispose();
    this.cameraController.dispose();
  }
}
