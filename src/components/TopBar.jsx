import {
  Map,
  Sun,
  Sunset,
  Moon,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ArrowUpRight,
} from 'lucide-react';
import { BRAND, LIGHTING_MODES } from '../data/headquartersData.js';

export default function TopBar({
  lightingMode,
  onCycleLighting,
  autoTour,
  onToggleAutoTour,
  audioEnabled,
  onToggleAudio,
  onOpenFloorplan,
  onOpenProjectBrief,
  onResetHome,
}) {
  const activeMode = LIGHTING_MODES.find((m) => m.id === lightingMode) || LIGHTING_MODES[0];
  const LightIcon =
    lightingMode === 'daylight' ? Sun : lightingMode === 'midnight' ? Moon : Sunset;

  return (
    <header className="topbar">
      <a
        id="brand-home-link"
        className="brand-link"
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onResetHome();
        }}
        aria-label="Ivirral Technologies headquarters entrance"
      >
        <img src="./ivirral-brand.svg" alt="" width="30" height="32" />
        <span className="brand-text">
          {BRAND.name}
          <small>{BRAND.suffix}</small>
        </span>
      </a>

      <nav className="topbar-controls" aria-label="Headquarters controls">
        <button
          id="btn-floorplan"
          type="button"
          className="hud-btn"
          onClick={onOpenFloorplan}
          aria-label="Open campus floorplan"
        >
          <Map size={14} />
          <span className="hud-btn-label">Map</span>
        </button>

        <button
          id="btn-lighting-mode"
          type="button"
          className="hud-btn"
          onClick={onCycleLighting}
          aria-label={`Switch lighting mode. Current: ${activeMode.label}`}
          title={`Lighting: ${activeMode.label}`}
        >
          <LightIcon size={14} />
          <span className="hud-btn-label">{activeMode.shortLabel}</span>
        </button>

        <button
          id="btn-auto-tour"
          type="button"
          className={`hud-btn ${autoTour ? 'is-active' : ''}`}
          onClick={onToggleAutoTour}
          aria-pressed={autoTour}
          aria-label={autoTour ? 'Pause cinema tour' : 'Start cinema tour'}
        >
          {autoTour ? <Pause size={14} /> : <Play size={14} />}
          <span className="hud-btn-label">{autoTour ? 'Pause' : 'Tour'}</span>
        </button>

        <button
          id="btn-audio-toggle"
          type="button"
          className={`hud-btn hud-btn-icon ${audioEnabled ? 'is-active' : ''}`}
          onClick={onToggleAudio}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Mute spatial audio' : 'Enable spatial audio'}
          title={audioEnabled ? 'Spatial audio on' : 'Spatial audio off'}
        >
          {audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>

        <button
          id="btn-start-project"
          type="button"
          className="hud-btn hud-btn-primary"
          onClick={onOpenProjectBrief}
        >
          <span className="hud-btn-label">Start a Project</span>
          <ArrowUpRight size={14} />
        </button>
      </nav>
    </header>
  );
}
