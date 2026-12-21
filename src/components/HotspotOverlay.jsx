import { X, ArrowUpRight } from 'lucide-react';
import {
  HOTSPOTS,
  AI_CORE_MODES,
  DESIGN_WALL_PROJECTS,
  BLUEPRINT_LAYERS,
} from '../data/headquartersData.js';

export default function HotspotOverlay({
  visibleHotspots,
  focusedHotspotId,
  onFocusHotspot,
  onCloseDossier,
  aiCoreMode,
  onSetAiCoreMode,
  designWallMode,
  onSetDesignWallMode,
  blueprintLayer,
  onSetBlueprintLayer,
  edgeSurge,
  onToggleEdgeSurge,
  onOpenProjectBrief,
  onOpenDemo,
}) {
  const activeHotspot = focusedHotspotId
    ? HOTSPOTS.find((h) => h.id === focusedHotspotId)
    : null;
  const currentAi = AI_CORE_MODES.find((m) => m.id === aiCoreMode) || AI_CORE_MODES[0];

  return (
    <>
      <div className="reticle-layer" aria-label="Interactive points of interest">
        {visibleHotspots.map((h) => (
          <button
            key={h.id}
            id={`hotspot-${h.id}`}
            type="button"
            className={`hotspot-reticle ${h.isFocused ? 'is-focused' : ''}`}
            style={{ left: `${h.x}px`, top: `${h.y}px` }}
            onClick={() => onFocusHotspot(h.isFocused ? null : h.id)}
            aria-label={`Inspect ${h.label}`}
          >
            <span className="hotspot-ring" aria-hidden="true" />
            <span className="hotspot-tag">{h.label}</span>
          </button>
        ))}
      </div>

      {activeHotspot && (
        <aside
          id="hotspot-dossier-drawer"
          className="dossier-drawer"
          aria-label={`${activeHotspot.label} inspection dossier`}
        >
          <div className="dossier-head">
            <span className="dossier-category">{activeHotspot.category}</span>
            <button
              id="btn-close-dossier"
              type="button"
              className="dossier-close"
              onClick={onCloseDossier}
              aria-label="Close inspection panel"
            >
              <X size={15} />
            </button>
          </div>

          <h2 className="dossier-title">{activeHotspot.headline}</h2>
          <p className="dossier-summary">{activeHotspot.summary}</p>

          <div className="dossier-specs">
            {activeHotspot.specs.map((sp) => (
              <div key={sp.label} className="dossier-spec-row">
                <span className="dossier-spec-label">{sp.label}</span>
                <span className="dossier-spec-val">{sp.value}</span>
              </div>
            ))}
          </div>

          {activeHotspot.demoId && onOpenDemo && (
            <button
              id="btn-launch-hotspot-demo"
              type="button"
              className="hud-btn hud-btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginBottom: '1rem' }}
              onClick={() => onOpenDemo(activeHotspot.demoId)}
            >
              <span>Launch Interactive Demo</span>
              <ArrowUpRight size={14} />
            </button>
          )}

          {activeHotspot.interactiveType === 'neural-core' && (
            <div className="dossier-controls">
              <span className="dossier-ctrl-label">Preview AI Use Case</span>
              <div className="mode-btn-row">
                {AI_CORE_MODES.map((m) => (
                  <button
                    key={m.id}
                    id={`btn-ai-mode-${m.id}`}
                    type="button"
                    className={`mode-btn ${aiCoreMode === m.id ? 'is-active' : ''}`}
                    onClick={() => onSetAiCoreMode(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="dossier-live-note">{currentAi.description}</p>
            </div>
          )}

          {activeHotspot.interactiveType === 'design-wall' && (
            <div className="dossier-controls">
              <span className="dossier-ctrl-label">Preview Wall Track</span>
              <div className="mode-btn-row">
                {DESIGN_WALL_PROJECTS.map((proj) => (
                  <button
                    key={proj.id}
                    id={`btn-design-track-${proj.id}`}
                    type="button"
                    className={`mode-btn ${designWallMode === proj.id ? 'is-active' : ''}`}
                    onClick={() => onSetDesignWallMode(proj.id)}
                  >
                    0{proj.id + 1}
                  </button>
                ))}
              </div>
              <p className="dossier-live-note">
                <strong>{DESIGN_WALL_PROJECTS[designWallMode]?.label}:</strong>{' '}
                {DESIGN_WALL_PROJECTS[designWallMode]?.subtitle}
              </p>
            </div>
          )}

          {activeHotspot.interactiveType === 'edge-globe' && (
            <div className="dossier-controls">
              <span className="dossier-ctrl-label">Global Routing Preview</span>
              <button
                id="btn-edge-surge"
                type="button"
                className={`mode-btn ${edgeSurge ? 'is-active' : ''}`}
                style={{ width: '100%', padding: '0.68rem', marginBottom: '0.6rem' }}
                onClick={onToggleEdgeSurge}
              >
                {edgeSurge ? 'Reset Traffic Preview' : 'Preview Peak Traffic Pattern'}
              </button>
              <p className="dossier-live-note">
                Shows how connected cloud applications route requests across regions cleanly during traffic spikes.
              </p>
            </div>
          )}

          {activeHotspot.interactiveType === 'blueprint-table' && (
            <div className="dossier-controls">
              <span className="dossier-ctrl-label">Planning Model Focus</span>
              <div className="mode-btn-row">
                {BLUEPRINT_LAYERS.map((layer) => (
                  <button
                    key={layer.id}
                    id={`btn-blueprint-${layer.id}`}
                    type="button"
                    className={`mode-btn ${blueprintLayer === layer.id ? 'is-active' : ''}`}
                    onClick={() => onSetBlueprintLayer(layer.id)}
                  >
                    {layer.label}
                  </button>
                ))}
              </div>
              <button
                id="btn-dossier-brief"
                type="button"
                className="hud-btn"
                style={{ width: '100%', justifyContent: 'center', marginTop: '0.45rem' }}
                onClick={onOpenProjectBrief}
              >
                <span>Send Project Enquiry</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          )}
        </aside>
      )}
    </>
  );
}
