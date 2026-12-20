import { BRAND } from '../data/headquartersData.js';

export default function Preloader({ progress, status, ready }) {
  return (
    <div
      className={`preloader ${ready ? 'is-hidden' : ''}`}
      role="status"
      aria-live="polite"
      aria-hidden={ready}
    >
      <div className="preloader-mark">
        <img src="./ivirral-brand.svg" alt="" width="38" height="40" />
        <div className="preloader-wordmark">
          <span>{BRAND.name}</span>
          <small>{BRAND.suffix}</small>
        </div>
      </div>

      <div className="preloader-track">
        <div className="preloader-fill" style={{ width: `${Math.min(100, Math.max(4, progress))}%` }} />
      </div>

      <div className="preloader-meta">
        <span>{status}</span>
        <span>{Math.round(progress)}%</span>
      </div>
    </div>
  );
}
