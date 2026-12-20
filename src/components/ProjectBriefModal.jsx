import { useState } from 'react';
import { X, Copy, Check, Mail } from 'lucide-react';
import { BRAND, BRIEF_OPTIONS } from '../data/headquartersData.js';

export default function ProjectBriefModal({
  open,
  onClose,
  onSelectBlueprintLayer,
}) {
  const [trackId, setTrackId] = useState(BRIEF_OPTIONS.tracks[0].id);
  const [timelineId, setTimelineId] = useState(BRIEF_OPTIONS.timelines[1].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const selectedTrack = BRIEF_OPTIONS.tracks.find((t) => t.id === trackId) || BRIEF_OPTIONS.tracks[0];
  const selectedTimeline = BRIEF_OPTIONS.timelines.find((t) => t.id === timelineId) || BRIEF_OPTIONS.timelines[0];

  const briefSummary = [
    `IVIRRAL TECHNOLOGIES — Project Briefing`,
    `Focus: ${selectedTrack.label}`,
    `Timeline: ${selectedTimeline.label}`,
    `Name: ${name || 'Not specified'}`,
    `Email: ${email || 'Not specified'}`,
    `Notes: ${notes || 'Scheduling initial discovery conversation.'}`,
  ].join('\n');

  const mailtoUrl = `mailto:${BRAND.email}?subject=${encodeURIComponent(
    `Project Enquiry — ${selectedTrack.label}`
  )}&body=${encodeURIComponent(briefSummary)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(briefSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      id="modal-project-brief"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <span className="modal-eyebrow">SKY PAVILION · PROJECT BRIEFING</span>
            <h2 id="brief-modal-title" className="modal-title">
              Shape your next build with us.
            </h2>
          </div>
          <button
            id="btn-close-brief"
            type="button"
            className="dossier-close"
            onClick={onClose}
            aria-label="Close project briefing modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="field-group">
          <span className="field-label">Primary Engagement Focus</span>
          <div className="option-grid">
            {BRIEF_OPTIONS.tracks.map((track) => (
              <button
                key={track.id}
                id={`brief-track-${track.id}`}
                type="button"
                className={`option-btn ${trackId === track.id ? 'is-active' : ''}`}
                onClick={() => {
                  setTrackId(track.id);
                  onSelectBlueprintLayer(track.layer);
                }}
              >
                {track.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-group">
          <span className="field-label">Target Delivery Horizon</span>
          <div className="option-grid cols-3">
            {BRIEF_OPTIONS.timelines.map((tl) => (
              <button
                key={tl.id}
                id={`brief-timeline-${tl.id}`}
                type="button"
                className={`option-btn ${timelineId === tl.id ? 'is-active' : ''}`}
                onClick={() => setTimelineId(tl.id)}
              >
                {tl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-group input-row">
          <div>
            <label htmlFor="brief-name" className="field-label">
              Your Name
            </label>
            <input
              id="brief-name"
              type="text"
              className="text-input"
              placeholder="Alex Mercer"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="brief-email" className="field-label">
              Work Email
            </label>
            <input
              id="brief-email"
              type="email"
              className="text-input"
              placeholder="alex@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="brief-notes" className="field-label">
            Project Context & Objectives
          </label>
          <textarea
            id="brief-notes"
            className="text-area"
            placeholder="Share a brief overview of what you are building, key goals, or operational bottlenecks..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="modal-actions">
          <button
            id="btn-copy-brief"
            type="button"
            className="hud-btn"
            onClick={handleCopy}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Brief Copied' : 'Copy Summary'}</span>
          </button>

          <a
            id="btn-send-brief"
            className="hud-btn hud-btn-primary"
            href={mailtoUrl}
          >
            <Mail size={14} />
            <span>Email {BRAND.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
