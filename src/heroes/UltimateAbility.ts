import { HeroAbility } from './HeroAbility';

export class UltimateAbility extends HeroAbility {
  constructor(name = 'Ultimate', cooldownDuration = 10.0) {
    super(name, cooldownDuration);
  }

  protected onActivate(): void {
    console.log('Ultimate Activated');
  }
}

export class RunnerUltimate extends UltimateAbility {
  constructor(cooldown = 10.0) {
    super('Runner Ultimate', cooldown);
  }

  protected onActivate(): void {
    console.log('Ultimate Activated');
  }
}
