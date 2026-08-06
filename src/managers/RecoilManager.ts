import type { ViewModelManager } from '../viewmodel/ViewModelManager';
import type { CameraController } from '../engine/CameraController';
import { ShellManager } from './ShellManager';

export class RecoilManager {
  private static instance: RecoilManager;
  private viewModelManager?: ViewModelManager;
  private cameraController?: CameraController;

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
    this.viewModelManager?.applyRecoil();
    this.viewModelManager?.triggerMuzzleFlash();
    this.cameraController?.addRecoil();
    this.cameraController?.addAimRecoil();
    ShellManager.getInstance().ejectShell();
  }
}
