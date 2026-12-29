# Swastik Kumar — 3D Portfolio

An interactive portfolio set in a Japanese inspired island environment. Drive a classic BMW through the scene and approach the floating signs to open information about projects, skills, and contact details.

## Stack

- **React 19** for the interface and component state
- **Vite 7** for the development server and production builds
- **Three.js 0.180** for real time 3D rendering
- **React Three Fiber 9** to build and update the Three.js scene from React
- **Drei 10** for GLTF loading and 3D HTML overlays
- **Lucide React** for interface icons
- **CSS** for the responsive overlays, panels, controls, and loading screen
- **Web Audio API** for the procedural engine rev sound
- Native HTML audio for the looping background piano track

## Run locally

Install Node.js, then from this directory run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The production commands are:

```sh
npm run build
npm run preview
```

## Driving and exploring

- **W / S**: drive forward / reverse
- **A / D**: steer left / right
- **Arrow keys**: the same driving controls
- **Shift**: stronger acceleration (same speed limit)
- **Hold Space while steering above 15 km/h**: handbrake drift, tire scrub, and dark tire marks
- **Touch controls**: shown on narrow screens
- Drive near a floating journey sign and click it to open its panel.

The chase camera follows the car. Steering is damped for smoother input. Acceleration is responsive and the speed is capped at about 50 km/h, assuming one scene unit is one metre. House, fence, wall, and island perimeter colliders stop the car; trees are intentionally pass-through. Collisions slow and bounce the car without damaging it. The front wheels pivot around their individual axle centers and roll with vehicle speed.

## Scene and audio

The scene uses the supplied modular environment and BMW GLB models, a red sky, warm sand colored ground and perimeter walls, instanced clouds, and a directional sun with shadows. The renderer is capped at device pixel ratio 1 and uses a compact shadow map to keep the scene responsive.

The loading screen uses a Japanese inspired seal and wave pattern. The supplied piano track plays in a loop at 30% volume after browser input unlocks audio. A speed-responsive engine tone is generated locally with the Web Audio API and peaks at 25% gain. Holding Space while steering plays the supplied `public/assets/drift-skid.mp3` effect at up to 40% volume. Tire mark buffers reset at the start of each drift, so a new drift begins under the car instead of connecting to the previous session. Browsers may require a click or key press before audio can play.

## Project structure

```text
src/
  App.jsx          Portfolio content, panels, audio, and driving UI
  main.jsx         React entry point
  styles.css       Page and responsive interface styles
  three/Scene.jsx  Island scene, car controls, collisions, and hotspots
public/assets/     GLB models, audio, and project preview assets
```

The 3D models, piano audio, drift effect, and RetinaVision preview in `public/assets` were provided for this project. Keep their source and licensing details with the assets when redistributing the portfolio.
