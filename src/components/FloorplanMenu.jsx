import { X } from 'lucide-react';
import { ZONES, BRAND } from '../data/headquartersData.js';

export default function FloorplanMenu({ open, activeZoneIndex, onSelectZone, onClose }) {
  if (!open) return null;

  return (
    <div
      id="modal-floorplan"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="floorplan-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel floorplan-modal">
        <div className="modal-header">
          <div>
            <span className="modal-eyebrow">EXPLORE ALL {ZONES.length} CONNECTED SPACES</span>
            <h2 id="floorplan-title" className="modal-title">
              Explore Our Services
            </h2>
          </div>
          <button
            id="btn-close-floorplan"
            type="button"
            className="dossier-close"
            onClick={onClose}
            aria-label="Close services menu"
          >
            <X size={16} />
          </button>
        </div>

        <div className="floorplan-grid">
          {ZONES.map((zone, idx) => (
            <button
              key={zone.id}
              id={`floorplan-zone-${zone.id}`}
              type="button"
              className={`floorplan-card ${activeZoneIndex === idx ? 'is-active' : ''}`}
              onClick={() => {
                onSelectZone(idx);
                onClose();
              }}
            >
              {zone.image && (
                <div className="floorplan-thumb">
                  <img src={zone.image} alt={zone.label} crossOrigin="anonymous" />
                </div>
              )}
              <div className="floorplan-meta">
                <span className="floorplan-code">
                  {zone.code} {activeZoneIndex === idx ? '· CURRENT' : ''}
                </span>
                <span className="floorplan-name">{zone.label}</span>
                <span className="floorplan-elev">{zone.elevation}</span>
              </div>
            </button>
          ))}
        </div>

        <p className="explore-note">
          Select any space to step directly inside. Scroll, use keys 1–{ZONES.length}, or click illuminated displays inside each room for live demos.
        </p>

        <div className="floorplan-footer">
          <span>{BRAND.tagline.toUpperCase()}</span>
          <span>{BRAND.copyright}</span>
        </div>
      </div>
    </div>
  );
}
