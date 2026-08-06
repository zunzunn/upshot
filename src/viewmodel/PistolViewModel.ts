import {
  BoxGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
} from 'three';

export class PistolViewModel {
  readonly group = new Group();
  readonly muzzleFlashGroup = new Group();

  constructor() {
    this.buildModel();
    this.buildMuzzleFlash();
  }

  private buildModel(): void {
    // 1. Receiver / Slide (Top Body)
    const slideGeo = new BoxGeometry(0.05, 0.07, 0.22);
    const slideMat = new MeshStandardMaterial({ color: 0x333333, roughness: 0.3 });
    const slide = new Mesh(slideGeo, slideMat);
    slide.position.set(0, 0, 0);
    slide.userData.noCollide = true;

    // 2. Barrel
    const barrelGeo = new BoxGeometry(0.025, 0.025, 0.24);
    const barrelMat = new MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });
    const barrel = new Mesh(barrelGeo, barrelMat);
    barrel.position.set(0, 0.01, -0.02);
    barrel.userData.noCollide = true;

    // 3. Grip (Handle)
    const gripGeo = new BoxGeometry(0.045, 0.14, 0.06);
    const gripMat = new MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 });
    const grip = new Mesh(gripGeo, gripMat);
    grip.position.set(0, -0.08, 0.04);
    grip.rotation.x = -0.25;
    grip.userData.noCollide = true;

    this.group.add(slide);
    this.group.add(barrel);
    this.group.add(grip);

    this.group.name = 'PistolViewModel';
    this.group.userData.noCollide = true;
  }

  private buildMuzzleFlash(): void {
    const flashGeo = new PlaneGeometry(0.1, 0.1);
    const flashMat = new MeshBasicMaterial({
      color: 0xffea00,
      side: DoubleSide,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });

    const flashMesh1 = new Mesh(flashGeo, flashMat);
    const flashMesh2 = new Mesh(flashGeo, flashMat);
    flashMesh2.rotation.y = Math.PI / 2;

    this.muzzleFlashGroup.add(flashMesh1);
    this.muzzleFlashGroup.add(flashMesh2);
    this.muzzleFlashGroup.position.set(0, 0.01, -0.15);
    this.muzzleFlashGroup.visible = false;
    this.muzzleFlashGroup.userData.noCollide = true;

    this.group.add(this.muzzleFlashGroup);
  }
}
