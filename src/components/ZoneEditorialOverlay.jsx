import { ArrowRight, ArrowUpRight, Mail, Instagram } from 'lucide-react';
import { BRAND } from '../data/headquartersData.js';
import { ZONES } from '../data/headquartersData.js';

export default function ZoneEditorialOverlay({
  activeZoneIndex,
  hidden,
  onEnterNext,
  onOpenProjectBrief,
}) {
  const zone = ZONES[activeZoneIndex] || ZONES[0];
  const nextZone = activeZoneIndex < ZONES.length - 1 ? ZONES[activeZoneIndex + 1] : null;

  return (
    <section
      id="zone-editorial-panel"
      className={`zone-editorial ${hidden ? 'is-hidden' : ''}`}
      aria-live="polite"
    >
      <div className="zone-meta-row">
        <span>
          {zone.code} / 0{ZONES.length} &nbsp;·&nbsp; {zone.eyebrow}
        </span>
        <span className="zone-meta-elevation">{zone.elevation}</span>
      </div>

      {/* Single semantic H1 on the page dynamically tracking the active architectural environment */}
      <h1 className="zone-title">
        {zone.title} <em>{zone.italicEmphasis}</em>
      </h1>

      <p className="zone-description">{zone.description}</p>

      {activeZoneIndex === 0 && (
        <div className="zone-purpose">
          <article><span>OUR VISION</span><p>To become a trusted technology partner helping businesses grow through useful, accessible and future-ready digital experiences.</p></article>
          <article><span>OUR MISSION</span><p>To turn business challenges into dependable digital solutions through thoughtful design, practical engineering and clear collaboration.</p></article>
        </div>
      )}

      {activeZoneIndex === 5 && (
        <div className="zone-contact">
          <a href={'mailto:' + BRAND.email}><Mail size={13} /> {BRAND.email}</a>
          <a href={BRAND.instagram} target="_blank" rel="noreferrer"><Instagram size={13} /> Instagram</a>
        </div>
      )}

      <div className="zone-capabilities" aria-label="Core capabilities">
        {zone.capabilities.map((cap) => (
          <span key={cap} className="zone-cap-tag">
            {cap}
          </span>
        ))}
      </div>

      {nextZone ? (
        <button
          id="btn-next-zone"
          type="button"
          className="zone-action"
          onClick={() => onEnterNext(activeZoneIndex + 1)}
        >
          <span>Enter {nextZone.label}</span>
          <ArrowRight size={14} />
        </button>
      ) : (
        <button
          id="btn-next-zone"
          type="button"
          className="zone-action"
          onClick={onOpenProjectBrief}
        >
          <span>Tell Us About Your Project</span>
          <ArrowUpRight size={14} />
        </button>
      )}
    </section>
  );
}
