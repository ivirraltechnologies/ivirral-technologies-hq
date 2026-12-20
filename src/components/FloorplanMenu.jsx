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
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <span className="modal-eyebrow">CAMPUS ELEVATION · 174 M CONTINUOUS SPINE</span>
            <h2 id="floorplan-title" className="modal-title">
              Headquarters Spatial Map
            </h2>
          </div>
          <button
            id="btn-close-floorplan"
            type="button"
            className="dossier-close"
            onClick={onClose}
            aria-label="Close floorplan map"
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
              <span className="floorplan-code">
                {zone.code} {activeZoneIndex === idx ? '· CURRENT' : ''}
              </span>
              <span className="floorplan-name">{zone.label}</span>
              <span className="floorplan-elev">{zone.elevation}</span>
            </button>
          ))}
        </div>

        <div className="elevation-spine">
          <span>Z +18M PLAZA</span>
          <span>────────── CONTINUOUS ARCHITECTURAL AXIS ──────────</span>
          <span>Z −158M SKYLINE</span>
        </div>

        <div
          style={{
            marginTop: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.62rem',
            letterSpacing: '0.1em',
            color: 'var(--ink-muted)',
          }}
        >
          <span>{BRAND.tagline.toUpperCase()}</span>
          <span>{BRAND.copyright}</span>
        </div>
      </div>
    </div>
  );
}
