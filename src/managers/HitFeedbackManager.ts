import type { Camera, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { Vector3 as ThreeVector3 } from 'three';
import type { IUpdatable, IDisposable } from '../types';

interface FloatingDamageText {
  element: HTMLDivElement;
  worldPos: ThreeVector3;
  yOffset: number;
  timer: number;
  duration: number;
}

export class HitFeedbackManager implements IUpdatable, IDisposable {
  private static instance: HitFeedbackManager;
  private hitMarkerEl!: HTMLDivElement;
  private hitMarkerTimer = 0;
  private floatingTexts: FloatingDamageText[] = [];
  private currentCamera?: Camera;

  static getInstance(): HitFeedbackManager {
    if (!HitFeedbackManager.instance) {
      HitFeedbackManager.instance = new HitFeedbackManager();
    }
    return HitFeedbackManager.instance;
  }

  init(): void {
    this.createHitMarkerUI();
  }

  setCamera(camera: Camera): void {
    this.currentCamera = camera;
  }

  private createHitMarkerUI(): void {
    if (this.hitMarkerEl) return;

    this.hitMarkerEl = document.createElement('div');
    this.hitMarkerEl.style.cssText = [
      'position:fixed',
      'top:50%',
      'left:50%',
      'transform:translate(-50%, -50%)',
      'width:24px',
      'height:24px',
      'pointer-events:none',
      'user-select:none',
      'z-index:9998',
      'opacity:0',
      'transition:opacity 75ms ease-out',
    ].join(';');

    this.hitMarkerEl.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <line x1="6" y1="6" x2="18" y2="18" />
        <line x1="18" y1="6" x2="6" y2="18" />
      </svg>
    `;

    document.body.appendChild(this.hitMarkerEl);
  }

  triggerHit(damage: number, isKill: boolean, hitPoint: Vector3, targetMesh?: Mesh, camera?: Camera): void {
    if (camera) {
      this.currentCamera = camera;
    }

    // 1 & 2. Hit / Kill Marker (75ms white or red)
    if (this.hitMarkerEl) {
      this.hitMarkerEl.style.color = isKill ? '#ff2222' : '#ffffff';
      this.hitMarkerEl.style.opacity = '1';
      this.hitMarkerTimer = 0.075;
    }

    // 3. Hit Flash (100ms white)
    if (targetMesh && targetMesh.material) {
      this.flashMesh(targetMesh);
    }

    // 4. Hit Text (0.5s fade upward)
    this.spawnFloatingDamage(damage, hitPoint);
  }

  private flashMesh(mesh: Mesh): void {
    const mat = mesh.material as MeshStandardMaterial;
    if (!mat || !mat.color) return;

    const originalColor = mat.color.getHex();
    mat.color.setHex(0xffffff);

    setTimeout(() => {
      mat.color.setHex(originalColor);
    }, 100);
  }

  private spawnFloatingDamage(damage: number, hitPoint: Vector3): void {
    const el = document.createElement('div');
    el.style.cssText = [
      'position:fixed',
      'font-family:monospace',
      'font-weight:bold',
      'font-size:20px',
      'color:#ffcc00',
      'text-shadow:1px 1px 2px #000, -1px -1px 2px #000, 1px -1px 2px #000, -1px 1px 2px #000',
      'pointer-events:none',
      'user-select:none',
      'z-index:9997',
      'transform:translate(-50%, -100%)',
    ].join(';');
    el.textContent = `${damage}`;
    document.body.appendChild(el);

    this.floatingTexts.push({
      element: el,
      worldPos: hitPoint.clone().add(new ThreeVector3(0, 1.0, 0)),
      yOffset: 0,
      timer: 0,
      duration: 0.5,
    });
  }

  update(dt: number, _elapsedTime?: number): void {
    if (this.hitMarkerTimer > 0) {
      this.hitMarkerTimer -= dt;
      if (this.hitMarkerTimer <= 0) {
        this.hitMarkerTimer = 0;
        if (this.hitMarkerEl) {
          this.hitMarkerEl.style.opacity = '0';
        }
      }
    }

    if (this.currentCamera) {
      const camera = this.currentCamera;
      const _projected = new ThreeVector3();

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const item = this.floatingTexts[i];
        item.timer += dt;
        item.yOffset += dt * 30;

        const progress = item.timer / item.duration;
        const opacity = Math.max(0, 1 - progress);
        item.element.style.opacity = opacity.toFixed(2);

        _projected.copy(item.worldPos);
        _projected.project(camera);

        if (_projected.z < 1) {
          const screenX = (_projected.x * 0.5 + 0.5) * window.innerWidth;
          const screenY = (-(_projected.y * 0.5) + 0.5) * window.innerHeight - item.yOffset;
          item.element.style.left = `${screenX.toFixed(1)}px`;
          item.element.style.top = `${screenY.toFixed(1)}px`;
          item.element.style.display = 'block';
        } else {
          item.element.style.display = 'none';
        }

        if (item.timer >= item.duration) {
          item.element.remove();
          this.floatingTexts.splice(i, 1);
        }
      }
    }
  }

  dispose(): void {
    if (this.hitMarkerEl) {
      this.hitMarkerEl.remove();
    }
    for (const item of this.floatingTexts) {
      item.element.remove();
    }
    this.floatingTexts = [];
  }
}
