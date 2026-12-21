import { useEffect, useRef, useState, useCallback } from 'react';
import { HeadquartersEngine } from './scene/HeadquartersEngine.js';
import { SpatialAudioEngine } from './audio/SpatialAudioEngine.js';
import { BRAND, LIGHTING_MODES, ZONES } from './data/headquartersData.js';
import Preloader from './components/Preloader.jsx';
import TopBar from './components/TopBar.jsx';
import ZoneEditorialOverlay from './components/ZoneEditorialOverlay.jsx';
import TimelineScrubber from './components/TimelineScrubber.jsx';
import HotspotOverlay from './components/HotspotOverlay.jsx';
import ProjectBriefModal from './components/ProjectBriefModal.jsx';
import FloorplanMenu from './components/FloorplanMenu.jsx';
import InteractiveDemoModal from './components/InteractiveDemoModal.jsx';

export default function App() {
  const stageRef = useRef(null);
  const engineRef = useRef(null);
  const audioRef = useRef(null);
  const lastZoneRef = useRef(0);
  const touchYRef = useRef(null);

  const [loadProgress, setLoadProgress] = useState(8);
  const [loadStatus, setLoadStatus] = useState('Preparing the Ivirral experience…');
  const [ready, setReady] = useState(false);
  const [webglError, setWebglError] = useState(null);

  const [progress, setProgress] = useState(0);
  const [activeZoneIndex, setActiveZoneIndex] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [visibleHotspots, setVisibleHotspots] = useState([]);

  const [lightingMode, setLightingMode] = useState('golden');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [focusedHotspotId, setFocusedHotspotId] = useState(null);
  const [editorialExpanded, setEditorialExpanded] = useState(false);
  const [activeDemoId, setActiveDemoId] = useState(null);
  const [aiCoreMode, setAiCoreMode] = useState('inference');
  const [designWallMode, setDesignWallMode] = useState(0);
  const [blueprintLayer, setBlueprintLayer] = useState('architecture');
  const [edgeSurge, setEdgeSurge] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [floorplanOpen, setFloorplanOpen] = useState(false);

  const handleOpenDemo = useCallback((demoId) => {
    setEditorialExpanded(false);
    setFloorplanOpen(false);
    setBriefOpen(false);
    setActiveDemoId(demoId);
    audioRef.current?.playChime(587.33);
  }, []);

  // Initialize Three.js WebGL Engine & Spatial Audio (StrictMode-safe cleanup)
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    const audio = new SpatialAudioEngine();
    audioRef.current = audio;

    try {
      const engine = new HeadquartersEngine(container, {
        onLoadProgress: (pct, msg) => {
          setLoadProgress(pct);
          setLoadStatus(msg);
        },
        onReady: () => {
          setTimeout(() => setReady(true), 260);
        },
        onOpenDemo: (demoId) => {
          setEditorialExpanded(false);
          setFloorplanOpen(false);
          setBriefOpen(false);
          setActiveDemoId(demoId);
          audio.playChime(587.33);
        },
        onFrameState: (fs) => {
          setProgress(fs.progress);
          setActiveZoneIndex(fs.activeZoneIndex);
          setAutoTour(fs.autoTour);
          setVisibleHotspots(fs.visibleHotspots);
          if (fs.activeZoneIndex !== lastZoneRef.current) {
            lastZoneRef.current = fs.activeZoneIndex;
            audio.setZone(fs.activeZoneIndex);
          }
        },
      });
      engineRef.current = engine;
    } catch (err) {
      console.error('Failed to initialize WebGL experience:', err);
      setWebglError(err?.message || 'WebGL is unavailable in this browser environment.');
      setReady(true);
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  // Mouse parallax + wheel scroll travel + touch drag
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onPointerMove = (e) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      engineRef.current?.setMouse(nx, ny);
    };

    const modalOpen = briefOpen || floorplanOpen || Boolean(activeDemoId);

    const onWheel = (e) => {
      if (modalOpen || focusedHotspotId) return;
      e.preventDefault();
      const step = Math.sign(e.deltaY) * Math.min(0.065, Math.abs(e.deltaY) * 0.00028);
      engineRef.current?.nudgeProgress(step);
    };

    const onTouchStart = (e) => {
      if (e.touches.length === 1) touchYRef.current = e.touches[0].clientY;
    };
    const onTouchMove = (e) => {
      if (modalOpen || focusedHotspotId) return;
      if (touchYRef.current === null || e.touches.length !== 1) return;
      const dy = touchYRef.current - e.touches[0].clientY;
      touchYRef.current = e.touches[0].clientY;
      engineRef.current?.nudgeProgress(dy * 0.0009);
    };
    const onTouchEnd = () => {
      touchYRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    stage.addEventListener('touchmove', onTouchMove, { passive: true });
    stage.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('touchstart', onTouchStart);
      stage.removeEventListener('touchmove', onTouchMove);
      stage.removeEventListener('touchend', onTouchEnd);
    };
  }, [briefOpen, floorplanOpen, activeDemoId, focusedHotspotId]);

  const handleSelectZone = useCallback((idx) => {
    setFocusedHotspotId(null);
    setEditorialExpanded(false);
    engineRef.current?.goToZone(idx);
    audioRef.current?.playChime(440 + idx * 55);
  }, []);

  const handleFocusHotspot = useCallback((id) => {
    setFocusedHotspotId(id);
    if (id) setEditorialExpanded(false);
    engineRef.current?.focusHotspot(id);
    if (id) audioRef.current?.playChime(659.25);
  }, []);

  const handleCycleLighting = useCallback(() => {
    setLightingMode((prev) => {
      const idx = LIGHTING_MODES.findIndex((m) => m.id === prev);
      const next = LIGHTING_MODES[(idx + 1) % LIGHTING_MODES.length].id;
      engineRef.current?.setLightingMode(next);
      return next;
    });
  }, []);

  const handleToggleAutoTour = useCallback(() => {
    setFocusedHotspotId(null);
    setEditorialExpanded(false);
    setAutoTour((prev) => {
      const next = !prev;
      engineRef.current?.setAutoTour(next);
      return next;
    });
  }, []);

  const handleToggleAudio = useCallback(() => {
    const on = audioRef.current?.toggle() || false;
    setAudioEnabled(on);
    if (on) audioRef.current?.setZone(lastZoneRef.current);
  }, []);

  const handleSetAiCoreMode = useCallback((mode) => {
    setAiCoreMode(mode);
    engineRef.current?.setAiCoreMode(mode);
    audioRef.current?.playChime(mode === 'training' ? 784 : mode === 'multi-agent' ? 698.5 : 587.3);
  }, []);

  const handleSetDesignWallMode = useCallback((idx) => {
    setDesignWallMode(idx);
    engineRef.current?.setDesignWallMode(idx);
  }, []);

  const handleSetBlueprintLayer = useCallback((layer) => {
    setBlueprintLayer(layer);
    engineRef.current?.setBlueprintLayer(layer);
  }, []);

  const handleToggleEdgeSurge = useCallback(() => {
    setEdgeSurge((prev) => {
      const next = !prev;
      engineRef.current?.setEdgeSurge(next);
      return next;
    });
  }, []);

  // Global keyboard shortcuts (arrows, 1-6 zones, Space auto-tour, Escape close)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape') {
        if (activeDemoId) setActiveDemoId(null);
        else if (briefOpen) setBriefOpen(false);
        else if (floorplanOpen) setFloorplanOpen(false);
        else if (focusedHotspotId) handleFocusHotspot(null);
        else if (editorialExpanded) setEditorialExpanded(false);
        return;
      }
      if (briefOpen || floorplanOpen || activeDemoId) return;

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        engineRef.current?.nudgeProgress(0.032);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        engineRef.current?.nudgeProgress(-0.032);
      } else if (e.key === ' ') {
        e.preventDefault();
        handleToggleAutoTour();
      } else if (e.key >= '1' && e.key <= String(ZONES.length)) {
        handleSelectZone(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDemoId, briefOpen, floorplanOpen, editorialExpanded, focusedHotspotId, handleFocusHotspot, handleSelectZone, handleToggleAutoTour]);

  const anyModalOpen = briefOpen || floorplanOpen || Boolean(activeDemoId);

  return (
    <main className="experience-root" id="top">
      <div ref={stageRef} className="scene-stage" />

      {webglError && (
        <div className="webgl-fallback" role="alert">
          <h1>{BRAND.fullName}</h1>
          <p>
            This interactive 3D experience needs hardware-accelerated WebGL in your browser. {webglError}
          </p>
          <a className="hud-btn hud-btn-primary" href={`mailto:${BRAND.email}`}>
            Contact {BRAND.email}
          </a>
        </div>
      )}

      {!webglError && (
        <>
          <Preloader progress={loadProgress} status={loadStatus} ready={ready} />

          <TopBar
            lightingMode={lightingMode}
            onCycleLighting={handleCycleLighting}
            autoTour={autoTour}
            onToggleAutoTour={handleToggleAutoTour}
            audioEnabled={audioEnabled}
            onToggleAudio={handleToggleAudio}
            onOpenFloorplan={() => {
              setEditorialExpanded(false);
              setFloorplanOpen(true);
            }}
            onOpenDemos={() => handleOpenDemo(ZONES[activeZoneIndex]?.defaultDemoId || 'dashboard')}
            onOpenProjectBrief={() => {
              setEditorialExpanded(false);
              setBriefOpen(true);
            }}
            onResetHome={() => {
              setFocusedHotspotId(null);
              setEditorialExpanded(false);
              setActiveDemoId(null);
              engineRef.current?.setProgress(0);
            }}
          />

          <HotspotOverlay
            visibleHotspots={visibleHotspots}
            focusedHotspotId={focusedHotspotId}
            onFocusHotspot={handleFocusHotspot}
            onCloseDossier={() => handleFocusHotspot(null)}
            aiCoreMode={aiCoreMode}
            onSetAiCoreMode={handleSetAiCoreMode}
            designWallMode={designWallMode}
            onSetDesignWallMode={handleSetDesignWallMode}
            blueprintLayer={blueprintLayer}
            onSetBlueprintLayer={handleSetBlueprintLayer}
            edgeSurge={edgeSurge}
            onToggleEdgeSurge={handleToggleEdgeSurge}
            onOpenProjectBrief={() => {
              setEditorialExpanded(false);
              setBriefOpen(true);
            }}
            onOpenDemo={handleOpenDemo}
          />

          <ZoneEditorialOverlay
            activeZoneIndex={activeZoneIndex}
            hidden={Boolean(focusedHotspotId) || anyModalOpen}
            expanded={editorialExpanded}
            onToggleExpanded={() => setEditorialExpanded((v) => !v)}
            onEnterNext={handleSelectZone}
            onOpenProjectBrief={() => {
              setEditorialExpanded(false);
              setBriefOpen(true);
            }}
            onOpenDemo={handleOpenDemo}
          />

          <TimelineScrubber
            progress={progress}
            activeZoneIndex={activeZoneIndex}
            onScrub={(t) => {
              setFocusedHotspotId(null);
              setEditorialExpanded(false);
              engineRef.current?.setProgress(t);
            }}
            onSelectZone={handleSelectZone}
          />

          <FloorplanMenu
            open={floorplanOpen}
            activeZoneIndex={activeZoneIndex}
            onSelectZone={handleSelectZone}
            onClose={() => setFloorplanOpen(false)}
          />

          <InteractiveDemoModal
            activeDemoId={activeDemoId}
            onChangeDemo={setActiveDemoId}
            onClose={() => setActiveDemoId(null)}
            onContinueToBrief={() => {
              setActiveDemoId(null);
              setBriefOpen(true);
            }}
          />

          <ProjectBriefModal
            open={briefOpen}
            onClose={() => setBriefOpen(false)}
            onSelectBlueprintLayer={handleSetBlueprintLayer}
          />
        </>
      )}
    </main>
  );
}
