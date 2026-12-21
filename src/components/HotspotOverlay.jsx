import { X, ArrowUpRight, MonitorPlay } from 'lucide-react';
import { HOTSPOTS } from '../data/headquartersData.js';

export default function HotspotOverlay({
  visibleHotspots,
  visibleScreens = [],
  focusedHotspotId,
  hideReticles = false,
  onFocusHotspot,
  onCloseDossier,
  onOpenProjectBrief,
  onOpenDemo,
}) {
  const activeHotspot = focusedHotspotId
    ? HOTSPOTS.find((h) => h.id === focusedHotspotId)
    : null;

  return (
    <>
      {!hideReticles && (
      <div className="reticle-layer" aria-label="Interactive points of interest">
        {visibleScreens.map((scr) => (
          <button
            key={scr.id}
            id={scr.id}
            type="button"
            className="screen-beacon"
            style={{ left: `${scr.x}px`, top: `${scr.y}px` }}
            onClick={() => onOpenDemo(scr.demoId)}
            aria-label={scr.label}
          >
            <MonitorPlay size={13} />
            <span>{scr.label}</span>
            <ArrowUpRight size={12} />
          </button>
        ))}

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
      )}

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

          <div className="dossier-controls">
            {activeHotspot.demoId && onOpenDemo && (
              <button
                id="btn-launch-hotspot-demo"
                type="button"
                className="hud-btn hud-btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginBottom: '0.55rem' }}
                onClick={() => onOpenDemo(activeHotspot.demoId)}
              >
                <MonitorPlay size={14} />
                <span>Launch Interactive Demo</span>
              </button>
            )}

            <button
              id="btn-dossier-brief"
              type="button"
              className="hud-btn"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={onOpenProjectBrief}
            >
              <span>Discuss This Service</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
