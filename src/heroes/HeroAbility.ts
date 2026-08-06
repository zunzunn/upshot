export abstract class HeroAbility {
  readonly name: string;
  readonly cooldownDuration: number;
  protected currentCooldown = 0;

  constructor(name: string, cooldownDuration = 0) {
    this.name = name;
    this.cooldownDuration = cooldownDuration;
  }

  canActivate(): boolean {
    return this.currentCooldown <= 0;
  }

  cooldownRemaining(): number {
    return Math.max(0, this.currentCooldown);
  }

  activate(): boolean {
    if (!this.canActivate()) return false;
    this.currentCooldown = this.cooldownDuration;
    this.onActivate();
    return true;
  }

  protected abstract onActivate(): void;

  update(deltaTime: number): void {
    if (this.currentCooldown > 0) {
      this.currentCooldown = Math.max(0, this.currentCooldown - deltaTime);
    }
  }

  resetCooldown(): void {
    this.currentCooldown = 0;
  }
}
