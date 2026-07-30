export const Actions = {
  moveForward: 'moveForward',
  moveBackward: 'moveBackward',
  moveLeft: 'moveLeft',
  moveRight: 'moveRight',
  jump: 'jump',
  sprint: 'sprint',
  crouch: 'crouch',
  dash: 'dash',
  ability: 'ability',
  fire: 'fire',
  ads: 'ads',
  reload: 'reload',
  interact: 'interact',
} as const;

export type Action = typeof Actions[keyof typeof Actions];
