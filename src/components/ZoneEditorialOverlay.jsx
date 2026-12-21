import {
  ArrowRight,
  ArrowUpRight,
  ChevronUp,
  ChevronDown,
  MonitorPlay,
  Mail,
  Instagram,
} from 'lucide-react';
import { BRAND, ZONES } from '../data/headquartersData.js';

export default function ZoneEditorialOverlay({
  activeZoneIndex,
  isLastZone,
  hidden,
  expanded,
  onToggleExpanded,
  onEnterNext,
  onOpenProjectBrief,
  onOpenDemo,
}) {
  const zone = ZONES[activeZoneIndex] || ZONES[0];
  const nextZone = activeZoneIndex < ZONES.length - 1 ? ZONES[activeZoneIndex + 1] : null;
  const demoId = zone.defaultDemoId || 'dashboard';

  return (
    <section
      id="zone-editorial-panel"
      className={`zone-editorial ${expanded ? 'is-expanded' : 'is-compact'} ${hidden ? 'is-hidden' : ''}`}
      aria-live="polite"
    >
      <div className="zone-meta-row">
        <span>
          {zone.code} / 0{ZONES.length} &nbsp;·&nbsp; {expanded ? zone.eyebrow : zone.label}
        </span>
        {expanded ? (
          <button
            id="btn-toggle-editorial"
            type="button"
            className="zone-collapse-btn"
            aria-expanded={true}
            onClick={onToggleExpanded}
            aria-label="Hide details panel"
          >
            <span>Hide</span>
            <ChevronDown size={13} />
          </button>
        ) : (
          <span className="zone-meta-elevation">{zone.elevation}</span>
        )}
      </div>

      {/* Single semantic H1 on the page dynamically tracking the active architectural environment */}
      <h1 className={`zone-title ${expanded ? '' : 'zone-title-compact'}`}>
        {zone.title} <em>{zone.italicEmphasis}</em>
      </h1>

      {!expanded ? (
        <div className="zone-compact-actions">
          <button
            id="btn-toggle-editorial"
            type="button"
            className="zone-compact-btn"
            aria-expanded={false}
            onClick={onToggleExpanded}
          >
            <span>Details</span>
            <ChevronUp size={13} />
          </button>

          <button
            id="btn-open-room-demo"
            type="button"
            className="zone-compact-btn is-accent"
            onClick={() => onOpenDemo(demoId)}
          >
            <MonitorPlay size={13} />
            <span>Live Demo</span>
          </button>

          {nextZone ? (
            <button
              id="btn-next-zone"
              type="button"
              className="zone-action"
              onClick={() => onEnterNext(activeZoneIndex + 1)}
            >
              <span>Enter</span>
              <ArrowRight size={13} />
            </button>
          ) : (
            <button
              id="btn-next-zone"
              type="button"
              className="zone-action"
              onClick={onOpenProjectBrief}
            >
              <span>Discuss</span>
              <ArrowUpRight size={13} />
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="zone-description">{zone.description}</p>

          {activeZoneIndex === 0 && (
            <>
              <p className="zone-story">{BRAND.story}</p>
              <div className="zone-purpose">
                <article>
                  <span>OUR VISION</span>
                  <p>{BRAND.vision}</p>
                </article>
                <article>
                  <span>OUR MISSION</span>
                  <p>{BRAND.mission}</p>
                </article>
              </div>
            </>
          )}

          {isLastZone && (
            <div className="zone-contact">
              <a href={'mailto:' + BRAND.email}>
                <Mail size={13} /> {BRAND.email}
              </a>
              <a href={BRAND.instagram} target="_blank" rel="noreferrer">
                <Instagram size={13} /> Instagram
              </a>
            </div>
          )}

          <div className="zone-capabilities" aria-label="What we deliver">
            {zone.capabilities.map((cap) => (
              <span key={cap} className="zone-cap-tag">
                {cap}
              </span>
            ))}
          </div>

          <div className="zone-expanded-actions">
            <button
              id="btn-open-room-demo"
              type="button"
              className="zone-compact-btn is-accent"
              onClick={() => onOpenDemo(demoId)}
            >
              <MonitorPlay size={13} />
              <span>Try Live Demo</span>
            </button>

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
          </div>
        </>
      )}
    </section>
  );
}
