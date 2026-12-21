import { useRef } from 'react';
import { ZONES } from '../data/headquartersData.js';

export default function TimelineScrubber({
  progress,
  activeZoneIndex,
  onScrub,
  onSelectZone,
}) {
  const trackRef = useRef(null);
  const draggingRef = useRef(false);

  const scrubFromClientX = (clientX) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = (clientX - rect.left) / Math.max(1, rect.width);
    onScrub(Math.max(0, Math.min(1, ratio)));
  };

  return (
    <>
      <nav className="timeline-dock" aria-label="Ivirral experience navigation">
        <div
          id="timeline-scrubber-track"
          ref={trackRef}
          className="timeline-track-wrap"
          role="slider"
          aria-label="Camera journey progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          tabIndex={0}
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scrubFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            scrubFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
        >
          <div className="timeline-rail">
            <div className="timeline-fill" style={{ width: `${progress * 100}%` }} />
            <div className="timeline-needle" style={{ left: `${progress * 100}%` }} />
          </div>
        </div>

        <div className="timeline-stops">
          {ZONES.map((zone, idx) => (
            <button
              key={zone.id}
              id={`nav-zone-${zone.id}`}
              type="button"
              className={`timeline-stop ${activeZoneIndex === idx ? 'is-active' : ''}`}
              aria-current={activeZoneIndex === idx ? 'location' : undefined}
              onClick={() => onSelectZone(idx)}
            >
              <span className="timeline-stop-num">{zone.code}</span>
              <span className="timeline-stop-label">{zone.shortLabel}</span>
            </button>
          ))}
        </div>
      </nav>
      <div className="timeline-hint" aria-hidden="true">
        Scroll / Keys 1–{ZONES.length}
      </div>
    </>
  );
}
