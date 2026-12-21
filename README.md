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
- **Interactive Capability Demo Studio (`InteractiveDemoModal.jsx`)**: Six live, working client-facing UI demos accessible via the topbar **Demos** button, the compact room bar, any hotspot dossier, or by **clicking directly on the 3D display boards** inside each room:
  - **Operations Dashboard**: Date-range switching, animated KPIs and bar chart, live search/status filter, click-to-cycle status badges, and inline record creation.
  - **Role-Based Login Portal**: Sign In / Create Account / Magic Link tabs, 1-click role presets, password visibility toggle, and unlocked portal view.
  - **Multi-Step Smart Scope Form**: 3-step guided builder with industry chips, team-size slider, capability cards, validation, summary receipt, and direct handoff to project enquiry.
  - **E-Commerce Storefront**: Category/search filters, interactive color swatch pickers, live cart quantity controls, shipping calculation, and demo express checkout.
  - **AI Assistant & Workflow Runner**: Streaming token-by-token answers plus a 5-step toggleable business automation runner.
  - **Cloud Deployment Console**: Environment & backup schedule switchers with an animated 5-stage release pipeline and scrolling terminal log.
- **Unobstructed Opening View & Collapsible Panel (`ZoneEditorialOverlay.jsx`)**: Opens with a sleek compact lower-left cinema bar (`Details` toggle, `Live Demo`, `Enter →`) leaving the full exterior building unobstructed until expanded.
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
- **Click 3D Display Boards**: Hover and click any screen mounted inside the rooms to open its matching live UI demo directly.
- **Timeline Scrubber**: Click any space (`01 Welcome` – `06 Contact`) or drag the progress rail directly.
- **Top Bar**: `Explore` services menu, `Demos` studio launcher, `Golden / Daylight / Midnight` lighting switcher, `Tour` auto-cruise, spatial audio toggle, and `Discuss a Project`.
- **Keyboard Shortcuts**: `Arrow Keys` step along the spline, `1`–`6` jump to spaces, `Space` toggles Auto-Tour, `Esc` closes modals/dossiers or collapses the details panel.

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
