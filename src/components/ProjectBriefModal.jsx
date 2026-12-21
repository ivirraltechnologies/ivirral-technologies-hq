import { useState } from 'react';
import { X, Copy, Check, Mail, Instagram } from 'lucide-react';
import { BRAND, BRIEF_OPTIONS } from '../data/headquartersData.js';

export default function ProjectBriefModal({
  open,
  onClose,
  onSelectBlueprintLayer,
}) {
  const [trackId, setTrackId] = useState(BRIEF_OPTIONS.tracks[0].id);
  const [timelineId, setTimelineId] = useState(BRIEF_OPTIONS.timelines[0].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [phone, setPhone] = useState('');
  const [contactMethod, setContactMethod] = useState('Email');
  const [budget, setBudget] = useState('To be discussed');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const selectedTrack = BRIEF_OPTIONS.tracks.find((t) => t.id === trackId) || BRIEF_OPTIONS.tracks[0];
  const selectedTimeline = BRIEF_OPTIONS.timelines.find((t) => t.id === timelineId) || BRIEF_OPTIONS.timelines[0];

  const briefSummary = [
    `IVIRRAL TECHNOLOGIES — Project Enquiry`,
    `Focus: ${selectedTrack.label}`,
    `Next step: ${selectedTimeline.label}`,
    `Name: ${name || 'Not specified'}`,
    `Email: ${email || 'Not specified'}`,
    `Phone: ${phone || 'Not provided'}`,
    `Preferred contact: ${contactMethod}`,
    `Budget: ${budget}`,
    `Project details: ${notes || 'To be discussed.'}`,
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
            <span className="modal-eyebrow">IVIRRAL TECHNOLOGIES · PROJECT ENQUIRY</span>
            <h2 id="brief-modal-title" className="modal-title">
              Tell us what you would like to build.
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

        <form onSubmit={(e) => { e.preventDefault(); window.location.href = mailtoUrl; }}>
        <div className="field-group">
          <span className="field-label">What do you need help with?</span>
          <div className="option-grid">
            {BRIEF_OPTIONS.tracks.map((track) => (
              <button
                key={track.id}
                id={`brief-track-${track.id}`}
                type="button"
                className={`option-btn ${trackId === track.id ? 'is-active' : ''}`}
                onClick={() => {
                  setTrackId(track.id);
                  onSelectBlueprintLayer?.(track.layer);
                }}
              >
                {track.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-group">
          <span className="field-label">What best describes your situation?</span>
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
              required
              placeholder="Your full name"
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
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="field-group input-row">
          <div><label htmlFor="brief-phone" className="field-label">Phone or WhatsApp (optional)</label><input id="brief-phone" type="tel" className="text-input" placeholder="Your contact number" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div><label htmlFor="brief-contact-method" className="field-label">How should we contact you?</label><select id="brief-contact-method" className="text-input" value={contactMethod} onChange={(e) => setContactMethod(e.target.value)}><option>Email</option><option>Phone</option><option>WhatsApp</option></select></div>
        </div>
        <div className="field-group"><label htmlFor="brief-budget" className="field-label">Estimated budget (optional)</label><select id="brief-budget" className="text-input" value={budget} onChange={(e) => setBudget(e.target.value)}><option>To be discussed</option><option>Under ₹25,000</option><option>₹25,000 – ₹50,000</option><option>₹50,000 – ₹1,00,000</option><option>₹1,00,000 – ₹3,00,000</option><option>Above ₹3,00,000</option></select></div>
        <div className="field-group">
          <label htmlFor="brief-notes" className="field-label">
            Project Context & Objectives
          </label>
          <textarea
            id="brief-notes"
            className="text-area"
            placeholder="Tell us about your business, the problem you want to solve, important features, or any existing system..."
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
            <span>{copied ? 'Brief Copied' : 'Copy Enquiry'}</span>
          </button>

          <button id="btn-send-brief" type="submit" className="hud-btn hud-btn-primary">
            <Mail size={14} />
            <span>Send Enquiry by Email</span>
          </button>
        </div>
        </form>
        <div className="contact-footer">
          <span>Prefer to contact us directly?</span>
          <a href={'mailto:' + BRAND.email}><Mail size={13} /> {BRAND.email}</a>
          <a href={BRAND.instagram} target="_blank" rel="noreferrer"><Instagram size={13} /> Instagram</a>
          <small>Your enquiry opens in your email app. No information is stored on this website.</small>
        </div>
      </div>
    </div>
  );
}
