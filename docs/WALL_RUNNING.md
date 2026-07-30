# Wall Running

## Activation

Wall running activates when **all** of these conditions are true:

| Condition | Check | Value |
|---|---|---|
| In air | `!grounded` | Not on ground |
| Touching wall | `solver.isTouchingWall` | Wall contact detected |
| Jump key held | `intent.jumpHeld` | Spacebar held down |
| Forward key held | `intent.forwardHeld` | W key held (not speed) |
| Minimum speed | `hSpeed >= wallRunMinimumSpeed` | ≥ 7 m/s |

### Why forwardHeld instead of speed > 0?

The original implementation checked `intent.speed > 0` which was tied to sprint state. When the player jumped while sprinting, then released sprint mid-air, `intent.speed` dropped from 8 to 5, which triggered the acceleration block, which decelerated the player, which dropped them below minimum speed, which exited wall run immediately. Using `forwardHeld` decouples wall running from sprint state entirely.

## Movement During Wall Run

```
1. Project velocity onto wallNormal:
     dot = v . wallNormal
2. Remove component into wall:
     v -= dot * wallNormal
3. Do NOT add any forward acceleration
4. Do NOT change speed (neither accelerate nor decelerate)
5. Player keeps their existing horizontal speed
```

This means:
- Player slides along the wall at their entry speed
- No speed gain from wall running
- No speed loss either (except from gravity)

## Gravity During Wall Run

```typescript
gravityMultiplier = wallRunGravityMultiplier; // 0.2
effectiveGravity = GRAVITY * 0.2; // -30 * 0.2 = -6 m/s²
```

This gives a slow descent along the wall, allowing the player to traverse horizontally while slowly dropping.

## Timer

```typescript
wallRunTimer += dt;
if (wallRunTimer > wallRunMaxDuration) { // 1.2 seconds
  exit wall run
}
```

The timer starts when wall run begins and resets to 0 on exit.

## Deactivation

Wall run exits when **any** of these are true:

| Condition | Why |
|---|---|
| `grounded === true` | Player touched ground → normal movement |
| `!solver.isTouchingWall` | Player left the wall (or wall ended) |
| `!intent.jumpHeld` | Player released jump → fall off |
| `hSpeed < wallRunMinimumSpeed` | Player slowed below 7 m/s (e.g., from turning) |
| `wallRunTimer > wallRunMaxDuration` | Timer expired → can't wall run forever |

## Wall Jump (Planned)

Wall jumping off the wall after releasing jump is planned but not yet implemented. Currently, releasing jump simply ends the wall run and the player falls with normal gravity.

## Edge Cases

### Entering wall run from jump

When the player jumps toward a wall, they must:
1. Reach the wall (horizontal speed toward it)
2. Have ≥ 7 m/s speed on contact
3. Be holding both jump and forward

If they approach too slowly (< 7 m/s), they'll slide down the wall without activating wall run.

### Corner transitions

Currently, wall run exits when the player reaches a corner (wall contact lost). Future improvements may allow wall-run-to-wall-run transfers.

### Ceiling collision during wall run

If the player's upward velocity carries them into a ceiling while wall running, the collision solver pushes them down. The wall run continues as long as wall contact is maintained.
