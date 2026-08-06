import { BoxGeometry, Mesh, MeshStandardMaterial, Scene, Vector3 } from 'three';
import type { Damageable } from './Damageable';
import { HealthComponent } from './HealthComponent';

export class TargetDummy implements Damageable {
  readonly health: HealthComponent;
  readonly mesh: Mesh;

  constructor(position = new Vector3(15, 1.5, 0), maxHealth = 100) {
    this.health = new HealthComponent(maxHealth);

    const geo = new BoxGeometry(1.5, 3.0, 1.5);
    const mat = new MeshStandardMaterial({ color: 0xff6600, roughness: 0.4 });
    this.mesh = new Mesh(geo, mat);
    this.mesh.position.copy(position);
    this.mesh.name = 'Target Dummy';
    this.mesh.userData.damageable = this;
    this.mesh.userData.noCollide = true;
  }

  addToScene(scene: Scene): void {
    scene.add(this.mesh);
  }

  takeDamage(amount: number): void {
    if (this.isDead()) return;

    this.health.takeDamage(amount);
    console.log(
      `[TargetDummy] Hit! Damage: ${amount} | Remaining HP: ${this.health.currentHealth}/${this.health.maxHealth}`,
    );

    if (this.isDead()) {
      console.log(`[TargetDummy] HP reached 0. Target Dummy destroyed/disabled!`);
      this.disable();
    }
  }

  isDead(): boolean {
    return this.health.isDead();
  }

  disable(): void {
    if (this.mesh.parent) {
      this.mesh.parent.remove(this.mesh);
    }
    this.mesh.visible = false;
    this.mesh.userData.noCollide = true;
  }
}
