import { Actions, type Action } from './InputActions';

export type BindingMap = Record<Action, string>;

export const DefaultBindings: BindingMap = {
  [Actions.moveForward]: 'KeyW',
  [Actions.moveBackward]: 'KeyS',
  [Actions.moveLeft]: 'KeyA',
  [Actions.moveRight]: 'KeyD',
  [Actions.jump]: 'Space',
  [Actions.sprint]: 'ShiftLeft',
  [Actions.crouch]: 'KeyC',
  [Actions.dash]: 'ShiftLeft',
  [Actions.ability]: 'KeyE',
  [Actions.fire]: 'Mouse0',
  [Actions.ads]: 'Mouse2',
  [Actions.reload]: 'KeyR',
  [Actions.interact]: 'KeyF',
  [Actions.grapple]: 'Mouse2',
  [Actions.selectWeapon1]: 'Digit1',
  [Actions.selectWeapon2]: 'Digit2',
  [Actions.abilityPassive]: 'KeyQ',
  [Actions.abilityUltimate]: 'KeyE',
};
