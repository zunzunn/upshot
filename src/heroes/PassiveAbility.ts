import { HeroAbility } from './HeroAbility';

export class PassiveAbility extends HeroAbility {
  constructor(name = 'Passive', cooldownDuration = 0) {
    super(name, cooldownDuration);
  }

  protected onActivate(): void {
    console.log(`[Passive] ${this.name} triggered`);
  }
}

export class PlaceholderPassive extends PassiveAbility {
  constructor() {
    super('None (Placeholder)', 0);
  }

  protected onActivate(): void {
    console.log('[Passive] Passive Ability Triggered (Placeholder)');
  }
}
