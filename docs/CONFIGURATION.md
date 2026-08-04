# Configuration

All constants in `src/movement/MovementConfig.ts`:

| Constant | Value | Notes |
|---|---|---|
| `walkSpeed` | 5 | Default ground speed |
| `sprintSpeed` | 8 | Sprint speed |
| `maxAirSpeed` | 4 | Max speed achievable in air via air acceleration |
| `groundAcceleration` | 35 | Per-component acceleration delta cap |
| `airAcceleration` | 8 | Source-style air acceleration factor |
| `gravity` | -30 | Gravity acceleration (negative = down) |
| `groundFriction` | 18 | Multiplicative friction factor (percentage per second) |
| `jumpImpulse` | 11 | Instant upward velocity on jump |
| `coyoteTime` | 0.10 | Seconds after leaving ground to still allow jump |
| `jumpBufferTime` | 0.10 | Seconds before landing that jump input is buffered |
| `bunnyHopWindow` | 0.12 | Seconds between hops to maintain combo |
| `bunnyHopSpeedGain` | 0.02 | 2% speed increase per bunny hop |
| `maxBunnyHopSpeed` | 12 | Max speed from bunny hopping |
| `slideInitialBoost` | 1.15 | Speed multiplier on slide entry |
| `slideFriction` | 2.5 | Multiplicative friction during slide |
| `slideMinSpeed` | 2.5 | Minimum speed to maintain slide |
| `slideMaxDuration` | 1.2 | Max slide time in seconds |
| `wallRunGravityMultiplier` | 0.2 | Gravity multiplier during wall run |
| `wallRunMinimumSpeed` | 7 | Minimum horizontal speed to activate wall run |
| `wallRunMaxDuration` | 1.2 | Max wall run time in seconds |
| `wallJumpPushForce` | 5 | Horizontal impulse magnitude on wall jump |

## Collision

Set in `Engine.ts`:

| Parameter | Value | Notes |
|---|---|---|
| Player halfWidth | 0.3 | AABB half-extent XZ |
| Player height | 1.8 | AABB full height Y |
| Ground Y | 0 | Implicit ground plane |
| Wall check offset | 0.001 | Nudge past halfWidth for wall detection |
