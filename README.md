# IVIRRAL TECHNOLOGIES — Interactive 3D Experience

An immersive, continuous real-time 3D web experience for **IVIRRAL TECHNOLOGIES**. Visitors arrive outside a full multi-story corporate building and landscaped arrival campus before gliding seamlessly along one continuous architectural spine across six connected service spaces.

---

## Six Connected Environments

| Zone | Space | Focus | Highlights |
| --- | --- | --- | --- |
| **01** | **Welcome to Ivirral** | `COMPANY OVERVIEW` | Full multi-story exterior building with illuminated rooftop **IVIRRAL TECHNOLOGIES** signage, 3-story flanking wings with bronze louver fins & solar canopies, arrival driveway, bollards, reflecting pools, monument pylon, sliding glass doors, and reception overview board. |
| **02** | **Digital Experiences** | `DESIGN & DIGITAL` | Fluted white oak ceiling slats, living moss wall, cantilevered mezzanine, and interactive **Web & UX Wall** (Business Websites, E-Commerce & UX, Client Experience Highlights). |
| **03** | **Software Development** | `CUSTOM SOFTWARE` | Custom web apps capabilities & delivery checklist monitors, Connected Business Operations system-flow boards, prototype plinth, and sprint room. |
| **04** | **AI & Automation** | `INTELLIGENT WORKFLOWS` | Octagonal dome housing an interactive **AI Workflows** visual demo (`Assistants`, `Workflows`, `Data Prep`) with room-specific use-case boards clearly labeled as illustrative demos. |
| **05** | **Cloud & Support** | `DEPLOYMENT & CARE` | Glass skywalk above fiber-optic conduits, server gallery, **Launch Readiness & Ongoing Care** boards, and illustrative concept routing map. |
| **06** | **Let’s Work Together** | `START A CONVERSATION` | Ascending gallery ramp opening onto a 270° panoramic glass pavilion with a project planning model, freestanding **How We Start Your Project & Direct Contact** board, and validated email enquiry modal. |

---

## Rendering & Architecture Highlights

- **Continuous One-Shot Camera Choreography**: Two 24-point centripetal Catmull-Rom splines (`CameraChoreographer.js`) opening on an elevated wide establishing shot (`z = 49`) framing the entire building and campus infrastructure, smoothly transitioning through all six connected spaces.
- **Procedural PBR Material Forge (`MaterialForge.js`)**: Paired diffuse, roughness, and bump maps synthesized procedurally on canvas with zero heavy external texture downloads.
- **Room-Specific Business Boards (`ScreenForge.js`)**: Seven staggered round-robin canvas displays covering service overviews, client-value highlights, website/e-commerce layouts, custom software checklists, connected operations flows, illustrative AI use-cases, launch readiness checklists, and project onboarding steps.
- **HDRI Sky & Adaptive Shadows (`LightingRig.js`)**: Lazily baked equirectangular sky domes transformed via `PMREMGenerator` for **Golden Hour**, **Architectural Noon**, and **Midnight Studio** lighting presets plus a camera-tracking shadow frustum widened for the exterior facade.
- **Cinematic Post-Processing & Adaptive Fallback (`HeadquartersEngine.js`)**:
  - **Ultra Tier (Hardware GPUs)**: 4× MSAA `HalfFloat` `EffectComposer`, `UnrealBloomPass`, custom `CinemaGradeShader`, `OutputPass`, `2048×2048` `PCFSoftShadowMap`, capped 2× DPR.
  - **Active + Adjacent Room Culling**: Renders and updates only the active space and its immediate neighbors, keeping sightlines intact while cutting draw calls by ~65%.
  - **Automatic Software-GL Safe Mode**: Detects SwiftShader/llvmpipe/Mesa or sustained slow frame intervals and activates `is-software-gl` balanced rendering cleanly without starving the compositor.
- **Articulated Human Presence (`HumanSystem.js`)**: 14 articulated figures performing walking gait loops, seated typing motions, conversational gestures, and atrium concierge duty.
- **Procedural Spatial Audio (`SpatialAudioEngine.js`)**: Zero-asset Web Audio API soundscape (muted until toggled).

---

## Controls & Shortcuts

- **Scroll / Trackpad / Touch Drag**: Glide forward or backward along the architectural spline.
- **Timeline Scrubber**: Click any space (`01 Welcome` – `06 Contact`) or drag the progress rail directly.
- **Interactive Reticles**: Click floating markers in any space for IT-service dossiers and interactive demos:
  - **Welcome → `About Ivirral` / `How We Work`**: Company overview and discovery-to-launch process.
  - **Digital Experiences → `Web & UX Services` / `UI Design Process`**: Cycle live Business Websites, E-Commerce & UX, and Client Priorities wall tracks.
  - **Software Development → `Custom Web Apps` / `APIs & Integrations`**: Tailored portals, dashboards, and system connectivity details.
  - **AI & Automation → `AI Workflows` / `Process Automation`**: Toggle illustrative `Assistants`, `Workflows`, and `Data Prep` visual demos.
  - **Cloud & Support → `Cloud & Deployment` / `Support & Care`**: Toggle illustrative network routing demo and inspect ongoing care scope.
  - **Let’s Work Together → `Project Planning` / `Direct Engineering`**: Switch planning model layers or open the validated project enquiry modal.
- **Top Bar**: `Explore` services menu, `Golden / Daylight / Midnight` lighting switcher, `Tour` auto-cruise, spatial audio toggle, and `Discuss a Project`.
- **Keyboard Shortcuts**: `Arrow Keys` step along the spline, `1`–`6` jump to spaces, `Space` toggles Auto-Tour, `Esc` closes focused dossiers or modals.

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
