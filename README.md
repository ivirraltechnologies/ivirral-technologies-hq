# IVIRRAL TECHNOLOGIES — Photorealistic 3D Walkthrough

An architectural, photorealistic web experience for **IVIRRAL TECHNOLOGIES**, spanning **8 seamlessly connected real-world spaces** powered by a real-time **WebGL2 3D-Depth Parallax, Optical Dolly & Atmospheric Shader Engine** — paired with a 6-app **Interactive Capability Demo Studio** and direct project enquiry workflow.

---

## Eight Connected Architectural Spaces

| Space | Name | Focus | Interactive Highlights |
| --- | --- | --- | --- |
| **01** | **Welcome to Ivirral** | `COMPANY OVERVIEW` | Sunlit multi-story travertine, glass & bronze-louver campus exterior with roofline **IVIRRAL TECHNOLOGIES** signage, reflecting pools, arrival driveway, olive trees, and company vision/mission overview. |
| **02** | **Reception & Lobby** | `FIRST IMPRESSIONS` | Horizontal reclaimed-timber feature wall with backlit brass **IVIRRAL TECHNOLOGIES** signage, terrazzo-and-wood desk, steel fern planters, and clickable analytics wall display (**Dashboard Demo**). |
| **03** | **Café & Design Commons** | `DESIGN & DIGITAL` | Tall sunlit black-framed windows, steel I-beams, timber & acoustic ceiling, white bell pendant lamps, oak collaboration tables, espresso bar, and **Storefront Demo** trigger. |
| **04** | **Software Studio** | `CUSTOM SOFTWARE` | Daylight engineering benches with dual monitors, oak acoustic ceiling slats, glass sprint huddle room, and clickable **Login Portal** & **Operations Dashboard** triggers. |
| **05** | **Executive Boardroom** | `DASHBOARDS & STRATEGY` | Panel-molded walls, tall draped windows, monumental walnut table with mirror-black glass spine reflecting the recessed multi-screen **Operations Dashboard** video wall. |
| **06** | **AI & Automation Lab** | `INTELLIGENT WORKFLOWS` | Concrete & smoked-glass applied AI studio with oak ceiling baffles and clickable wall-mounted workflow automation display (**AI & Workflow Runner Demo**). |
| **07** | **Cloud & Support Center** | `DEPLOYMENT & CARE` | Glass-enclosed enterprise server room beside dark slate terrazzo corridor, travertine ops console, and clickable multi-monitor **Cloud Deploy Console** wall. |
| **08** | **Sky Pavilion & Contact** | `START A CONVERSATION` | 270° panoramic skyline lounge, fluted walnut ceiling, cognac-leather & linen seating, olive trees, clickable roadmap easel (**Smart Scope Form**), and direct Email / Instagram contact. |

---

## Technology & Visual Highlights

- **Real-Time WebGL2 Cinema Walkthrough Engine (`CinemaStageEngine.js` & `cinemaShaders.js`)**:
  - Eight high-resolution `1920×1080` architectural WebP plates (`~2.0 MB` total with perspective depth maps) streamed progressively so the opening exterior appears immediately.
  - 3-tap iterative perspective depth-parallax shader reacting smoothly to cursor movement and subtle Steadicam breathing.
  - Seamless optical dolly transitions with radial perspective push, subtle motion micro-blur, and warm doorway aperture glow between rooms.
  - Floating sunlit dust-mote particle overlay responding subtly to lighting moods.
- **Live Lighting Switcher**: Instant real-time grading between **Daylight** (crisp architectural clarity), **Golden Hour** (warm sunlight wash & soft diagonal shafts), and **Evening Studio** (cool slate shadows preserving illuminated interiors and displays).
- **Interactive Capability Demo Studio (`InteractiveDemoModal.jsx`)**: Six live, client-facing UI demos launchable from the top bar **Demos** button, each space's compact bar, hotspot dossiers, or directly from **clickable displays inside the rooms**:
  - **Operations Dashboard** (date horizons, KPIs, bar chart, filters, status cycling, add row)
  - **Role-Based Login Portal** (Sign In / Create Account / Magic Link, role presets, password toggle, portal view)
  - **Multi-Step Smart Scope Form** (3-step builder, industry chips, team-size slider, summary, direct brief handoff)
  - **E-Commerce Storefront** (category/search filter, color swatches, cart quantities, shipping, demo checkout)
  - **AI Assistant & Workflow Runner** (streaming responses + 5-step toggleable automation runner)
  - **Cloud Deployment Console** (environment & backup switchers, animated 5-stage release pipeline, terminal logs)
- **Visual Explore Menu (`FloorplanMenu.jsx`)**: 4×2 photographic thumbnail gallery jumping cleanly to any space.
- **Collapsible Opening HUD (`ZoneEditorialOverlay.jsx`)**: Starts compact so the full building and rooms stay unobstructed until expanded.
- **Spatial Audio (`SpatialAudioEngine.js`)**: Procedural Web Audio API soundscapes tailored for all 8 spaces (muted until toggled).

---

## Controls & Shortcuts

- **Scroll / Trackpad / Touch Drag**: Glide smoothly through all 8 connected spaces.
- **Click Illuminated Screen Beacons**: Open the corresponding live interactive UI demo directly from the room's wall display or monitor.
- **Explore Menu / Timeline Scrubber**: Jump straight to any space (`01 Arrival` – `08 Contact`) or scrub continuously.
- **Keyboard Shortcuts**: `Arrow Keys` step forward/backward, `1`–`8` jump to spaces, `Space` toggles Auto-Tour, `Esc` closes modals/dossiers or collapses Details.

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
- **Three.js 0.175** (WebGL2 custom GLSL shader engine + perspective particles)
- **Vanilla CSS** design system (`Instrument Serif`, `Manrope`, `DM Mono`)
- **Lucide React** icons

---

## Contact

**IVIRRAL TECHNOLOGIES** — *Practical technology. Thoughtful engineering. Built around your business.*  
`ivirraltechnologies@gmail.com` · Instagram [@ivirraltechnologies](https://www.instagram.com/ivirraltechnologies)
