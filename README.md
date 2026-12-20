# IVIRRAL TECHNOLOGIES — Interactive 3D Architectural Headquarters

An immersive, continuous real-time 3D web experience for **IVIRRAL TECHNOLOGIES**. Instead of scrolling through a conventional landing page, visitors glide seamlessly along a single ~174-meter architectural spine connecting six living environments—from exterior reflecting basins to an executive sky pavilion framed by a 270-degree dusk metropolis skyline.

---

## Six Connected Environments

| Zone | Space | Elevation | Architectural Highlights |
| --- | --- | --- | --- |
| **01** | **Arrival Atrium** | `LVL 01 · +0.00M` | Travertine forecourt, animated water basins, proximity-driven sliding glass portal doors, fluted limestone feature wall, concierge monolith, and suspended **Kinetic Orbital Sculpture**. |
| **02** | **Living Workspace** | `LVL 01–02 · +2.40M` | Fluted European white oak ceiling slats, two-story biophilic living moss wall, floating walnut staircase, cantilevered glass mezzanine, and interactive **Design System Wall**. |
| **03** | **Engineering Studio** | `LVL 01 · +0.00M` | Acoustic engineering bays, dual-display live IDE and system pipeline monitors, brushed-bronze desk lamps, floating **Prototype Plinth**, and glass-walled Sprint Architecture Room. |
| **04** | **AI Laboratory** | `LVL 01 · DOME 10.5M` | Optical airlock vestibule, 26-meter octagonal dome with glowing skylight oculus, **Autonomous Neural Core** (custom GLSL volumetric sphere + 500 instanced synaptic nodes), liquid-cooled compute monoliths, and a 4-axis kinematic calibration robotic arm. |
| **05** | **Systems Vault** | `LVL 01 · SUB-0.68M` | Laminated glass skywalk suspended above animated GLSL fiber-optic conduits, 12 glass-enclosed titanium server monolith racks (648 instanced status LEDs), and the **Global Edge Network Hologram** with intercontinental packet arcs. |
| **06** | **Sky Pavilion** | `LVL 02 · +1.80M` | Ascending glass gallery ramp opening onto a 270-degree panoramic curtain wall overlooking 170+ procedural skyscrapers, a 7-meter smoked-walnut executive table, bronze linear chandelier, and an interactive **Holographic Architectural Blueprint**. |

---

## Rendering & Architecture Highlights

- **Continuous One-Shot Camera Choreography**: Two 24-point centripetal Catmull-Rom splines (`CameraChoreographer.js`) with smooth damping, dynamic FOV breathing, mouse-look parallax, and close-up hotspot focus blending.
- **Procedural PBR Material Forge (`MaterialForge.js`)**: Zero external heavy textures—paired diffuse, roughness, and bump maps synthesized procedurally on canvas for Roman honed travertine, polished terrazzo, dark slate, European white oak, smoked walnut, brushed bronze, anodized titanium, botanical moss, woven acoustic fabric, animated water ripples, and radial contact AO decals.
- **Live Animated Canvas Displays (`ScreenForge.js`)**: Six staggered round-robin canvas textures driving live brand telemetry, interactive UI design systems, TypeScript/Rust IDE code, microservice architecture pipelines, AI attention matrices, and global cloud node metrics.
- **HDRI Sky & Adaptive Shadows (`LightingRig.js`)**: Pre-baked procedural equirectangular sky domes transformed via `PMREMGenerator` for **Golden Hour**, **Architectural Noon**, and **Midnight Studio** lighting presets (lazily baked on switch), plus a camera-tracking tight shadow frustum quantized along Z to eliminate shimmer.
- **Cinematic Post-Processing & Adaptive Fallback (`HeadquartersEngine.js`)**:
  - **Ultra Tier (Hardware GPUs)**: 4× MSAA `HalfFloat` `EffectComposer`, `UnrealBloomPass`, custom `CinemaGradeShader` (optical vignette, subtle chromatic aberration, delicate 35mm grain), `OutputPass`, `2048×2048` `PCFSoftShadowMap`, capped 2× DPR.
  - **Active + Adjacent Room Culling**: Renders and updates only the active space and its immediate neighbors, keeping continuous sightlines through every portal while cutting draw calls by ~65%.
  - **Automatic Software-GL Safe Mode**: Detects SwiftShader/llvmpipe/Mesa or sustained slow frame intervals and automatically steps down cleanly to balanced rendering without starving the compositor.
- **Articulated Human Presence (`HumanSystem.js`)**: 14 architectural figures with tailored neutral attire performing continuous walking gait cycles along Catmull-Rom loops, seated typing motions, conversational gestures, and atrium concierge duty.
- **Procedural Spatial Audio (`SpatialAudioEngine.js`)**: Zero-asset Web Audio API soundscape (muted until toggled) blending filtered room tone and warm harmonic chords tailored to each environment.

---

## Controls & Shortcuts

- **Scroll / Trackpad / Touch Drag**: Glide forward or backward along the architectural spline.
- **Timeline Scrubber**: Click any room (`01 Atrium` – `06 Pavilion`) or drag the progress rail directly.
- **Interactive Reticles**: Click floating circular markers in any room to zoom into a close-up inspection dossier with live interactive controls:
  - **AI Lab → Neural Core**: Switch between `Inference`, `Multi-Agent`, and `Training` simulations live.
  - **Living Workspace → Design System Wall**: Cycle live UI showcase tracks (`01`–`03`).
  - **Systems Vault → Global Edge Globe**: Toggle peak global traffic routing speed.
  - **Sky Pavilion → Blueprint Table**: Switch holographic layers (`Architecture`, `Systems`, `Scale`) or launch the project briefing.
- **Top Bar**:
  - `Map`: Open campus spatial elevation menu.
  - `Golden / Daylight / Midnight`: Switch full HDRI lighting & skyline mood.
  - `Tour`: Toggle autonomous cinema fly-through.
  - Audio icon: Enable or mute procedural spatial soundscape.
  - `Start a Project`: Open the interactive briefing configurator synced to the Sky Pavilion hologram.
- **Keyboard Shortcuts**: `Arrow Keys` step along the spline, `1`–`6` jump to rooms, `Space` toggles Auto-Tour, `Esc` closes focused dossiers or modals.

---

## Local Development

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

---

## Stack

- **React 18** + **Vite 6**
- **Three.js 0.175** (WebGL2, GLSL shaders, InstancedMesh, PMREM, EffectComposer)
- **Vanilla CSS** design system with Google Fonts (`Instrument Serif`, `Manrope`, `DM Mono`)
- **Lucide React** icons

---

## Verification Notes

- Verified clean production build (`vite build`, zero warnings/errors, split vendor chunks for `three`, `react`, and app code).
- Verified HTTP 200 delivery, zero console/page errors, exactly one semantic `<h1>`, preloader dismissal, Zone 01 HUD accessibility tree, and automatic `is-software-gl` safe-mode activation in headless Chromium.
- Headless remote sandbox screenshot capture (`capturePage`) timed out under SwiftShader WebGL; visual screenshot review in a hardware-accelerated desktop browser is recommended prior to public launch.

---

## Contact

**IVIRRAL TECHNOLOGIES** — *Technology that moves business forward.*  
`ivirraltechnologies@gmail.com`
