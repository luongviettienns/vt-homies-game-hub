# VT & Homies Game Hub

Guess Who? multiplayer game hub with React, Vite, Three.js, React Three Fiber, Socket.IO and a server-authoritative game engine.

## Run locally

```bash
npm install
npm run dev
# in another terminal
npm run server
```

Open the Vite URL in two browser windows. Create a room in one window and join with the room code in the second.

## 3D rendering

The table scene is built at runtime with Three.js and React Three Fiber. It uses procedural geometry for the table, seats and player avatars, PBR-style `meshStandardMaterial`, dynamic shadows, fog, tone mapping, orbit camera, instanced-style particle points, bloom, vignette, film noise and adaptive quality modes.

Graphics modes are LOW, MED, HIGH and ULTRA. HIGH and ULTRA request a high-performance WebGL context, higher pixel ratio, more particles, dynamic shadows and post-processing. LOW reduces GPU work for weaker devices. No static character images are used.

The current scene stays procedural for the environment while `public/hero_character.glb` supplies the reusable player and table character asset. The fallback remains playable if the GLB cannot load.

During a game, the default camera is first person. Use `ORBIT VIEW` for inspection, `HUD ON/OFF` to toggle the compact overlay, or press `H` to toggle it from the keyboard. Graphics presets are LOW, MED, HIGH and ULTRA.

## Tests

`npm test` runs the authoritative game engine tests. `npm run build` verifies the production bundle. A Playwright smoke run verified the create-room and start-game flow, the Three.js canvas mount, and the game screen.
