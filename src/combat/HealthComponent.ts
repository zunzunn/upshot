import type { Damageable } from './Damageable';

export class HealthComponent implements Damageable {
  readonly maxHealth: number;
  currentHealth: number;

  constructor(maxHealth = 100) {
    this.maxHealth = maxHealth;
    this.currentHealth = maxHealth;
  }

  takeDamage(amount: number): void {
    this.currentHealth = Math.max(0, this.currentHealth - amount);
  }

  isDead(): boolean {
    return this.currentHealth <= 0;
  }
}
