# MovementPlayground Scene

## Overview

Programmatic test scene with 5 build sections. Spawn at `(0, 3, 0)`.

## Ground

- 200 × 2 × 200 box, positioned at (0, -1, 0), color 0x555555
- `noCollide` — visual only; ground collision via solver's y=0 plane

## Sprint Lane

- 80 × 0.5 × 4 track, positioned at (40, 0.25, 0), color 0x777777
- `noCollide`
- Runs along +X axis from spawn

## Bunny Hop Lane

- 5 boxes (2 × 0.5 × 2) at z = 10, 18, 26, 34, 42, positioned at x=0
- Color 0x999999, `noCollide`
- Spaced 8 units apart along Z axis

## Wall Run Corridor

- Two walls (50 × 8 × 0.5) at z = -3 and z = 3
- Positioned at (25, 4, -3) and (25, 4, 3)
- Color 0x444444
- **NOT** `noCollide` — these are real colliders
- Walls are 6 units apart (face to face)

## Gap Test

- 4 elevated platforms (4 × 0.5 × 4) at x = -30
- Heights: 0.25, 2.25, 4.25, 6.25 at z = 10, 18, 26, 34
- Color 0x6a6a6a, `noCollide`
- Platforms at increasing heights with increasing distance

## Collision Summary

| Element | noCollide | Reason |
|---|---|---|
| Ground | true | Visual only; solver floor at y=0 |
| Sprint lane | true | Visual only |
| Bunny hop boxes | true | Visual only |
| Gap platforms | true | Visual only |
| Corridor walls | false | Real colliders for wall running |
