export class AssetManager {
  private static instance: AssetManager;

  static getInstance(): AssetManager {
    if (!AssetManager.instance) {
      AssetManager.instance = new AssetManager();
    }
    return AssetManager.instance;
  }

  dispose(): void {
  }
}
