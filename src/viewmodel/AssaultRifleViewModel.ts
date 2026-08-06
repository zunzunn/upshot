import {
  BoxGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
} from 'three';

export class AssaultRifleViewModel {
  readonly group = new Group();
  readonly muzzleFlashGroup = new Group();

  constructor() {
    this.buildModel();
    this.buildMuzzleFlash();
  }

  private buildModel(): void {
    // 1. Receiver (Body)
    const receiverGeo = new BoxGeometry(0.08, 0.1, 0.3);
    const receiverMat = new MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.4 });
    const receiver = new Mesh(receiverGeo, receiverMat);
    receiver.position.set(0, 0, 0);
    receiver.userData.noCollide = true;

    // 2. Barrel
    const barrelGeo = new BoxGeometry(0.03, 0.03, 0.35);
    const barrelMat = new MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.2 });
    const barrel = new Mesh(barrelGeo, barrelMat);
    barrel.position.set(0, 0.02, -0.325);
    barrel.userData.noCollide = true;

    // 3. Stock
    const stockGeo = new BoxGeometry(0.06, 0.08, 0.22);
    const stockMat = new MeshStandardMaterial({ color: 0x111111, roughness: 0.6 });
    const stock = new Mesh(stockGeo, stockMat);
    stock.position.set(0, -0.01, 0.24);
    stock.userData.noCollide = true;

    // 4. Magazine
    const magGeo = new BoxGeometry(0.04, 0.18, 0.08);
    const magMat = new MeshStandardMaterial({ color: 0x202020, roughness: 0.5 });
    const magazine = new Mesh(magGeo, magMat);
    magazine.position.set(0, -0.12, -0.04);
    magazine.rotation.x = -0.2;
    magazine.userData.noCollide = true;

    this.group.add(receiver);
    this.group.add(barrel);
    this.group.add(stock);
    this.group.add(magazine);

    this.group.name = 'AssaultRifleViewModel';
    this.group.userData.noCollide = true;
  }

  private buildMuzzleFlash(): void {
    const flashGeo = new PlaneGeometry(0.12, 0.12);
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
    this.muzzleFlashGroup.position.set(0, 0.02, -0.52);
    this.muzzleFlashGroup.visible = false;
    this.muzzleFlashGroup.userData.noCollide = true;

    this.group.add(this.muzzleFlashGroup);
  }
}
