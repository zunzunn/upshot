import { EventBus } from '../core/EventBus';
import { Scene } from '../scenes/Scene';

export class SceneManager {
  private static instance: SceneManager;
  private scenes = new Map<string, Scene>();
  private activeId: string | null = null;
  private _activeScene: Scene | null = null;

  static getInstance(): SceneManager {
    if (!SceneManager.instance) {
      SceneManager.instance = new SceneManager();
    }
    return SceneManager.instance;
  }

  add(id: string, scene: Scene): void {
    this.scenes.set(id, scene);
  }

  remove(id: string): void {
    if (this.activeId === id) {
      this._activeScene?.onExit();
      this.activeId = null;
      this._activeScene = null;
    }
    this.scenes.delete(id);
  }

  async setActive(id: string): Promise<void> {
    const scene = this.scenes.get(id);
    if (!scene) {
      throw new Error(`Scene '${id}' not found`);
    }

    this._activeScene?.onExit();
    const prevId = this.activeId;

    this.activeId = id;
    this._activeScene = scene;
    scene.onEnter();

    EventBus.getInstance().emit('sceneChange', { from: prevId, to: id });
  }

  get activeScene(): Scene | null {
    return this._activeScene;
  }

  get currentId(): string | null {
    return this.activeId;
  }
}
