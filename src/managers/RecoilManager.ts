import type { ViewModelManager } from '../viewmodel/ViewModelManager';
import type { CameraController } from '../engine/CameraController';
import type { IUpdatable } from '../types';

export class RecoilManager implements IUpdatable {
  private static instance: RecoilManager;
  private viewModelManager?: ViewModelManager;
  private cameraController?: CameraController;

  private shotCount = 0;
  private timeSinceLastShot = 0;
  private readonly recoilResetTime = 0.25;

  static getInstance(): RecoilManager {
    if (!RecoilManager.instance) {
      RecoilManager.instance = new RecoilManager();
    }
    return RecoilManager.instance;
  }

  init(viewModelManager: ViewModelManager, cameraController: CameraController): void {
    this.viewModelManager = viewModelManager;
    this.cameraController = cameraController;
  }

  triggerRecoil(): void {
    this.shotCount++;
    this.timeSinceLastShot = 0;

    // Recoil scaling curve: first shot has 0.15 scale, ramping up to 1.0 by shot 5
    let scale = 1.0;
    if (this.shotCount === 1) {
      scale = 0.15;
    } else if (this.shotCount === 2) {
      scale = 0.4;
    } else if (this.shotCount === 3) {
      scale = 0.7;
    } else if (this.shotCount === 4) {
      scale = 0.85;
    }

    this.viewModelManager?.applyRecoil();
    this.viewModelManager?.triggerMuzzleFlash();
    this.cameraController?.addRecoil(scale);
    this.cameraController?.addAimRecoil(scale);
  }

  update(dt: number, _elapsedTime?: number): void {
    this.timeSinceLastShot += dt;
    if (this.timeSinceLastShot >= this.recoilResetTime) {
      this.shotCount = 0;
    }
  }
}
