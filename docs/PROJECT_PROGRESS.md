# VT & Homies — AAA Cinematic Progress

## Current target

Build one photoreal cinematic character and one realistic social-table scene for the fullscreen HUD. The browser version must stay playable with quality presets.

## Pipeline

| Phase | Scope | Status | Definition of done |
|---|---|---:|---|
| 0 | Tracking and baseline | Done | Progress file, build and gameplay tests recorded |
| 1 | Blender character | In progress | One GLB and BLEND asset with PBR materials, rig, preview render |
| 2 | Character animation | Planned | Idle, breathing, look-at and one emote clip |
| 3 | Cinematic environment | In progress | Procedural room shell, room lighting and set dressing are in place. HDRI and texture pass remain |
| 4 | AAA-style shader pass | Planned | Rim, emissive, fog, bloom, DOF and color grade presets |
| 5 | HUD and first-person integration | Done | First-person camera, orbit toggle, interactive character, synced HUD and HUD visibility toggle |
| 6 | Performance and QA | Planned | LOW/MED/HIGH/ULTRA checks, responsive layout and smoke tests |

## Baseline

- Frontend `src/main.jsx` and `src/styles.css`
- Blender source `assets/blender/create_hero.py`
- Blender project `assets/hero_character.blend`
- Runtime asset `public/hero_character.glb`
- HUD screenshot `artifacts/hud-final.png`
- `npm.cmd test` passes 2 tests
- `npm.cmd run build` passes

## Decisions

- Use Blender as the source of truth and export glTF/GLB for the browser.
- Build one hero asset first, then reuse the pipeline for the character roster.
- Keep the browser renderer on Three.js. Use quality presets for expensive effects.
- Keep a playable fallback path while the cinematic asset pipeline evolves.

## Change log

### 2026-12-17

- Added a Blender-generated hero asset with PBR-style materials and a compact rig.
- Added GLB loading, hover/click interaction and first-person/orbit camera switching.
- Aligned fullscreen HUD layers with the 3D canvas.
- Added HUD visibility toggle through `HUD ON/OFF` and keyboard shortcut `H` while preserving the toggle control when the overlay is hidden.
- Added a procedural cinematic room shell with walls, structural light strips, emissive wall panel and colored practical lights.
- Verified build, game engine tests and Playwright canvas smoke flow.

## Next action

Upgrade the hero source in `assets/blender/create_hero.py` with a render camera, three-point lighting and a material preview render. Keep the export path unchanged so the frontend contract stays stable.

## Known limits

- The current hero is a stylized blockout and does not yet meet photoreal AAA quality.
- Facial animation, hair cards, 4K texture sets and full animation clips are still missing.
- WebGL quality must be balanced against browser GPU limits.
