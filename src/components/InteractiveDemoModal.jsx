import { useEffect, useRef, useState } from 'react';
import {
  X,
  LayoutDashboard,
  Lock,
  ClipboardList,
  ShoppingBag,
  Sparkles,
  Cloud,
  Eye,
  EyeOff,
  Plus,
  Minus,
  Trash2,
  Check,
  Send,
  Play,
  ArrowUpRight,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

const DEMO_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'login', label: 'Login Portal', icon: Lock },
  { id: 'form', label: 'Smart Form', icon: ClipboardList },
  { id: 'ecommerce', label: 'Storefront', icon: ShoppingBag },
  { id: 'ai-playground', label: 'AI & Workflows', icon: Sparkles },
  { id: 'cloud-console', label: 'Cloud Deploy', icon: Cloud },
];

const INITIAL_RECORDS = [
  { id: 'IV-101', project: 'Client Ordering Portal', team: 'Web Apps', status: 'active', owner: 'Operations' },
  { id: 'IV-102', project: 'Retail Storefront Redesign', team: 'E-Commerce', status: 'in-review', owner: 'Design' },
  { id: 'IV-103', project: 'Enquiry Routing Workflow', team: 'Automation', status: 'completed', owner: 'Engineering' },
  { id: 'IV-104', project: 'Cloud Backup & SSL Setup', team: 'Cloud Care', status: 'active', owner: 'Infrastructure' },
  { id: 'IV-105', project: 'Partner Analytics Dashboard', team: 'Web Apps', status: 'in-review', owner: 'Product' },
];

const CHART_SERIES = {
  '7d': [
    { lbl: 'Mon', v: 32 },
    { lbl: 'Tue', v: 48 },
    { lbl: 'Wed', v: 41 },
    { lbl: 'Thu', v: 64 },
    { lbl: 'Fri', v: 58 },
    { lbl: 'Sat', v: 44 },
    { lbl: 'Sun', v: 52 },
  ],
  '30d': [
    { lbl: 'Wk 1', v: 44 },
    { lbl: 'Wk 2', v: 58 },
    { lbl: 'Wk 3', v: 53 },
    { lbl: 'Wk 4', v: 76 },
  ],
  'qtr': [
    { lbl: 'Jan', v: 52 },
    { lbl: 'Feb', v: 68 },
    { lbl: 'Mar', v: 84 },
    { lbl: 'Apr', v: 79 },
  ],
};

const ROLE_PRESETS = [
  {
    id: 'owner',
    title: 'Business Owner',
    email: 'owner@company.example',
    access: ['Approve milestones & budgets', 'View full revenue & KPI overview', 'Direct engineering channel'],
  },
  {
    id: 'ops',
    title: 'Operations Lead',
    email: 'operations@company.example',
    access: ['Manage tasks & team dashboards', 'Trigger workflow automations', 'Export operational reports'],
  },
  {
    id: 'client',
    title: 'Client Portal',
    email: 'client@partner.example',
    access: ['Preview staging releases', 'Submit feedback & approvals', 'Track active support tickets'],
  },
];

const STORE_PRODUCTS = [
  {
    id: 'p1',
    name: 'Studio Desk Lamp',
    category: 'Lighting',
    price: 129,
    swatches: ['#c9a97c', '#202630', '#dfd8ca'],
    bg: 'linear-gradient(135deg, #251d17 0%, #443123 100%)',
  },
  {
    id: 'p2',
    name: 'Acoustic Monitor Stand',
    category: 'Workspace',
    price: 89,
    swatches: ['#303642', '#70513b', '#9da5b0'],
    bg: 'linear-gradient(135deg, #17202e 0%, #27374e 100%)',
  },
  {
    id: 'p3',
    name: 'Wireless Studio Headphones',
    category: 'Audio',
    price: 219,
    swatches: ['#1d2129', '#c9a97c', '#438be8'],
    bg: 'linear-gradient(135deg, #141b29 0%, #21304a 100%)',
  },
  {
    id: 'p4',
    name: 'Ambient Light Bar',
    category: 'Lighting',
    price: 64,
    swatches: ['#f58220', '#9acbff', '#e9e4da'],
    bg: 'linear-gradient(135deg, #241a18 0%, #3d2820 100%)',
  },
];

const AI_STARTERS = [
  'How can you automate incoming customer enquiries?',
  'What does a custom business dashboard usually include?',
  'Should we start with a website redesign or web app?',
];

const AI_RESPONSES = {
  'How can you automate incoming customer enquiries?':
    'Recommended workflow:\n1. Smart website form captures goal, urgency, and contact details.\n2. Automatic tagging routes leads to your CRM or spreadsheet.\n3. Instant confirmation email sets clear expectations.\n4. Team notification flags high-priority requests immediately.',
  'What does a custom business dashboard usually include?':
    'A practical dashboard typically brings together:\n• Role-based login so each team sees relevant data.\n• Live KPI summary cards with date-range comparisons.\n• Searchable, filterable tables with one-click status updates.\n• Exportable reports and automated alerts.',
  'Should we start with a website redesign or web app?':
    'If visitors struggle to understand your offer or enquire, start with a fast, conversion-focused website.\nIf your internal team loses hours juggling spreadsheets and manual handoffs, prioritize a focused web app or portal first—we can scope both phases clearly.',
};

const WORKFLOW_DEFS = [
  { id: 'wf1', title: 'New Enquiry Received', detail: 'Capture validated form fields & contact info' },
  { id: 'wf2', title: 'Smart Classification', detail: 'Tag topic: Website, App, AI, or Support' },
  { id: 'wf3', title: 'CRM Record Created', detail: 'Sync structured entry to your database' },
  { id: 'wf4', title: 'Auto-Reply Sent', detail: 'Deliver branded confirmation to the client' },
  { id: 'wf5', title: 'Team Notification', detail: 'Alert engineering lead for fast follow-up' },
];

const DEPLOY_STAGES = [
  { id: 'checks', label: 'Code Checks', log: 'Lint, schema validation & type checks passed.' },
  { id: 'build', label: 'Build Bundle', log: 'Optimized production assets bundled cleanly.' },
  { id: 'ssl', label: 'SSL & Security', log: 'HTTPS certificate & security headers verified.' },
  { id: 'switch', label: 'Live Release', log: 'Zero-downtime rollout switched cleanly.' },
  { id: 'backup', label: 'Backup Check', log: 'Automated restore point confirmed.' },
];

/* --- 1. OPERATIONS DASHBOARD --- */
function DashboardDemo() {
  const [range, setRange] = useState('30d');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [records, setRecords] = useState(INITIAL_RECORDS);
  const [newName, setNewName] = useState('');
  const [newTeam, setNewTeam] = useState('Web Apps');

  const cycleStatus = (id) => {
    const order = ['active', 'in-review', 'completed'];
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: order[(order.indexOf(r.status) + 1) % order.length] } : r
      )
    );
  };

  const addRecord = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const nextNum = 101 + records.length;
    setRecords((prev) => [
      { id: `IV-${nextNum}`, project: newName.trim(), team: newTeam, status: 'active', owner: 'Client' },
      ...prev,
    ]);
    setNewName('');
  };

  const filtered = records.filter((r) => {
    const matchesStatus = filter === 'all' || r.status === filter;
    const q = search.trim().toLowerCase();
    const matchesText =
      !q || r.project.toLowerCase().includes(q) || r.team.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
    return matchesStatus && matchesText;
  });

  const activeCount = records.filter((r) => r.status === 'active').length;
  const reviewCount = records.filter((r) => r.status === 'in-review').length;
  const doneCount = records.filter((r) => r.status === 'completed').length;
  const chart = CHART_SERIES[range];
  const bonus = doneCount * 3;

  return (
    <>
      <div className="demo-section-head">
        <div>
          <h2>Business Operations Dashboard</h2>
          <p>Click any status badge to cycle progress live, filter records, or add a custom project row.</p>
        </div>
        <div className="demo-pill-row" role="group" aria-label="Time range">
          {[['7d', '7 Days'], ['30d', '30 Days'], ['qtr', 'Quarter']].map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              className={`demo-seg-btn ${range === id ? 'is-active' : ''}`}
              onClick={() => setRange(id)}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="demo-kpi-grid">
        <div className="demo-kpi">
          <div className="demo-kpi-label">Total Items</div>
          <div className="demo-kpi-val">{records.length}</div>
          <div className="demo-kpi-sub">Tracked live</div>
        </div>
        <div className="demo-kpi">
          <div className="demo-kpi-label">Active</div>
          <div className="demo-kpi-val">{activeCount}</div>
          <div className="demo-kpi-sub">In delivery</div>
        </div>
        <div className="demo-kpi">
          <div className="demo-kpi-label">In Review</div>
          <div className="demo-kpi-val">{reviewCount}</div>
          <div className="demo-kpi-sub">Staging ready</div>
        </div>
        <div className="demo-kpi">
          <div className="demo-kpi-label">Completed</div>
          <div className="demo-kpi-val">{doneCount}</div>
          <div className="demo-kpi-sub">Launched cleanly</div>
        </div>
      </div>

      <div className="demo-dash-split">
        <div className="demo-surface">
          <div className="demo-toolbar">
            <input
              type="text"
              className="demo-input"
              placeholder="Search projects, teams, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="demo-pill-row">
              {['all', 'active', 'in-review', 'completed'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`demo-seg-btn ${filter === st ? 'is-active' : ''}`}
                  onClick={() => setFilter(st)}
                >
                  {st === 'in-review' ? 'Review' : st}
                </button>
              ))}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="demo-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Project</th>
                  <th>Track</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>{r.id}</td>
                    <td><strong>{r.project}</strong></td>
                    <td>{r.team}</td>
                    <td>
                      <button
                        type="button"
                        className={`status-chip ${r.status}`}
                        onClick={() => cycleStatus(r.id)}
                        title="Click to cycle status"
                      >
                        {r.status.replace('-', ' ')}
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
                      No matching items.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <form className="demo-inline-add" onSubmit={addRecord}>
            <input
              type="text"
              className="demo-input"
              placeholder="Add your own project item..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <select
              className="demo-input"
              style={{ flex: '0 0 135px' }}
              value={newTeam}
              onChange={(e) => setNewTeam(e.target.value)}
            >
              <option>Web Apps</option>
              <option>E-Commerce</option>
              <option>Automation</option>
              <option>Cloud Care</option>
            </select>
            <button type="submit" className="hud-btn hud-btn-primary">
              <Plus size={13} />
              <span>Add</span>
            </button>
          </form>
        </div>

        <div className="demo-surface">
          <div className="demo-kpi-label" style={{ marginBottom: '0.5rem' }}>
            Throughput Overview ({range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : 'Quarter'})
          </div>
          <div className="demo-bar-chart">
            {chart.map((pt, i) => {
              const h = Math.min(98, pt.v + (i === chart.length - 1 ? bonus : 0));
              return (
                <div key={pt.lbl} className="demo-bar-col">
                  <span className="demo-bar-val">{h}</span>
                  <div
                    className={`demo-bar ${i === chart.length - 1 ? 'is-peak' : ''}`}
                    style={{ height: `${h}%` }}
                  />
                  <span className="demo-bar-lbl">{pt.lbl}</span>
                </div>
              );
            })}
          </div>
          <p className="dossier-live-note" style={{ marginTop: '0.85rem' }}>
            Bar heights respond directly as you complete tasks or change reporting horizons—illustrative UI demo only.
          </p>
        </div>
      </div>
    </>
  );
}

/* --- 2. ROLE-BASED LOGIN & CLIENT PORTAL --- */
function LoginPortalDemo() {
  const [authTab, setAuthTab] = useState('signin');
  const [role, setRole] = useState(ROLE_PRESETS[0]);
  const [email, setEmail] = useState(ROLE_PRESETS[0].email);
  const [password, setPassword] = useState('demo-secure-pass');
  const [showPw, setShowPw] = useState(false);
  const [msg, setMsg] = useState('');
  const [signedInUser, setSignedInUser] = useState(null);

  const pickRole = (preset) => {
    setRole(preset);
    setEmail(preset.email);
    setPassword('demo-secure-pass');
    setMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setMsg('Please enter a valid work email address.');
      return;
    }
    if (authTab !== 'magic' && password.length < 4) {
      setMsg('Please enter at least 4 characters for the demo password.');
      return;
    }
    if (authTab === 'magic') {
      setMsg(`Magic link preview generated for ${email}. Click Sign In to explore the portal.`);
      return;
    }
    setSignedInUser({ email, role });
    setMsg('');
  };

  if (signedInUser) {
    return (
      <>
        <div className="demo-section-head">
          <div>
            <h2>Welcome, {signedInUser.role.title}</h2>
            <p>Signed in as {signedInUser.email} · Sample role-based workspace view</p>
          </div>
          <button
            type="button"
            className="hud-btn"
            onClick={() => setSignedInUser(null)}
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
        <div className="demo-portal-grid">
          <div className="demo-surface">
            <div className="demo-kpi-label" style={{ marginBottom: '0.65rem' }}>Role Permissions Enabled</div>
            {signedInUser.role.access.map((item) => (
              <div key={item} style={{ display: 'flex', gap: '0.5rem', padding: '0.45rem 0', fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
                <Check size={15} color="#7cc9a0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div className="demo-surface">
            <div className="demo-kpi-label" style={{ marginBottom: '0.65rem' }}>Recent Portal Activity</div>
            <div className="demo-cart-row"><span>Staging build preview approved</span><span style={{ color: 'var(--ink-muted)', fontSize: '0.72rem' }}>Today</span></div>
            <div className="demo-cart-row"><span>New security header check passed</span><span style={{ color: 'var(--ink-muted)', fontSize: '0.72rem' }}>Yesterday</span></div>
            <div className="demo-cart-row"><span>Weekly milestone summary shared</span><span style={{ color: 'var(--ink-muted)', fontSize: '0.72rem' }}>3 days ago</span></div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="demo-auth-grid">
      <div className="demo-auth-aside">
        <div>
          <ShieldCheck size={24} color="#f58220" />
          <h2>Secure Client &amp; Team Access</h2>
          <p className="dossier-live-note">
            Choose a sample role preset below to preview how role-based permissions shape your portal after sign-in.
          </p>
          <div className="demo-role-grid">
            {ROLE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`demo-role-btn ${role.id === p.id ? 'is-active' : ''}`}
                onClick={() => pickRole(p)}
              >
                <span>{p.title}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem' }}>USE →</span>
              </button>
            ))}
          </div>
        </div>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--ink-muted)' }}>
          INTERACTIVE AUTH DEMO · NO REAL ACCOUNT REQUIRED
        </span>
      </div>

      <form className="demo-surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', justifyContent: 'center' }} onSubmit={handleSubmit}>
        <div className="demo-pill-row" style={{ alignSelf: 'flex-start' }}>
          {[['signin', 'Sign In'], ['signup', 'Create Account'], ['magic', 'Magic Link']].map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              className={`demo-seg-btn ${authTab === id ? 'is-active' : ''}`}
              onClick={() => { setAuthTab(id); setMsg(''); }}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div>
          <label className="field-label" htmlFor="demo-login-email">Work Email</label>
          <input
            id="demo-login-email"
            type="email"
            className="demo-input"
            style={{ width: '100%' }}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {authTab !== 'magic' && (
          <div>
            <label className="field-label" htmlFor="demo-login-pw">Password</label>
            <div className="demo-pw-wrap">
              <input
                id="demo-login-pw"
                type={showPw ? 'text' : 'password'}
                className="demo-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="demo-pw-eye"
                onClick={() => setShowPw((s) => !s)}
                aria-label="Toggle password visibility"
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        )}

        {msg && <p className="demo-form-msg">{msg}</p>}

        <button type="submit" className="hud-btn hud-btn-primary" style={{ justifyContent: 'center', height: '40px' }}>
          <span>
            {authTab === 'magic' ? 'Preview Magic Link' : authTab === 'signup' ? 'Create Demo Account' : 'Enter Role Portal'}
          </span>
          <ArrowUpRight size={14} />
        </button>
      </form>
    </div>
  );
}

/* --- 3. MULTI-STEP SMART FORM & SCOPE BUILDER --- */
function SmartFormDemo({ onContinueToBrief }) {
  const [step, setStep] = useState(1);
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('Retail & E-Commerce');
  const [teamSize, setTeamSize] = useState(12);
  const [selectedCaps, setSelectedCaps] = useState(['Company Website', 'Operations Dashboard']);
  const [err, setErr] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const industries = ['Retail & E-Commerce', 'Services & Consulting', 'Healthcare', 'Logistics', 'SaaS & Tech'];
  const caps = [
    'Company Website',
    'E-Commerce Storefront',
    'Operations Dashboard',
    'Client Login Portal',
    'Payment Integration',
    'AI Business Assistant',
    'Workflow Automation',
    'Cloud & Ongoing Care',
  ];

  const toggleCap = (c) => {
    setSelectedCaps((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  if (submitted) {
    return (
      <div className="demo-surface" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
        <Check size={28} color="#7cc9a0" style={{ marginBottom: '0.6rem' }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, margin: '0 0 0.5rem', fontSize: '2rem' }}>
          Scope Preview Ready
        </h2>
        <p className="dossier-live-note" style={{ maxWidth: '52ch', margin: '0 auto 1.2rem' }}>
          {company || 'Your team'} ({industry}, ~{teamSize} staff) selected {selectedCaps.length} capability modules:{' '}
          {selectedCaps.join(', ')}.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
          <button type="button" className="hud-btn" onClick={() => { setSubmitted(false); setStep(1); }}>
            Edit Scope
          </button>
          <button type="button" className="hud-btn hud-btn-primary" onClick={onContinueToBrief}>
            <span>Continue to Direct Enquiry</span>
            <ArrowUpRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="demo-section-head">
        <div>
          <h2>Multi-Step Smart Scope Form</h2>
          <p>Experience guided validation, conditional chips, and clean summary generation.</p>
        </div>
      </div>

      <div className="demo-stepper">
        {[['01', 'Business Profile'], ['02', 'Capabilities'], ['03', 'Summary']].map(([num, lbl], idx) => {
          const sNum = idx + 1;
          return (
            <div key={num} className={`demo-step ${step === sNum ? 'is-active' : step > sNum ? 'is-done' : ''}`}>
              {num} · {lbl}
            </div>
          );
        })}
      </div>

      <div className="demo-surface" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {step === 1 && (
          <>
            <div>
              <label className="field-label" htmlFor="demo-scope-company">Business or Project Name</label>
              <input
                id="demo-scope-company"
                type="text"
                className="demo-input"
                style={{ width: '100%' }}
                placeholder="e.g., Northstar Supply Co."
                value={company}
                onChange={(e) => { setCompany(e.target.value); setErr(''); }}
              />
            </div>
            <div>
              <span className="field-label">Industry</span>
              <div className="demo-chip-grid">
                {industries.map((ind) => (
                  <button
                    key={ind}
                    type="button"
                    className={`option-btn ${industry === ind ? 'is-active' : ''}`}
                    style={{ padding: '0.45rem 0.72rem' }}
                    onClick={() => setIndustry(ind)}
                  >
                    {ind}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="demo-team-slider">Team Size: {teamSize} people</label>
              <input
                id="demo-team-slider"
                type="range"
                min={1}
                max={120}
                value={teamSize}
                onChange={(e) => setTeamSize(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#f58220' }}
              />
            </div>
          </>
        )}

        {step === 2 && (
          <div className="demo-cap-grid">
            {caps.map((cap) => {
              const sel = selectedCaps.includes(cap);
              return (
                <button
                  key={cap}
                  type="button"
                  className={`demo-cap-card ${sel ? 'is-selected' : ''}`}
                  onClick={() => toggleCap(cap)}
                >
                  <span>{cap}</span>
                  {sel && <Check size={14} color="#f58220" />}
                </button>
              );
            })}
          </div>
        )}

        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className="demo-cart-row"><span>Business</span><strong>{company || 'New Venture'}</strong></div>
            <div className="demo-cart-row"><span>Industry</span><strong>{industry}</strong></div>
            <div className="demo-cart-row"><span>Team Size</span><strong>{teamSize} people</strong></div>
            <div className="demo-cart-row"><span>Modules ({selectedCaps.length})</span><strong>{selectedCaps.join(' · ')}</strong></div>
          </div>
        )}

        {err && <p className="demo-form-msg">{err}</p>}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem' }}>
          <button
            type="button"
            className="hud-btn"
            disabled={step === 1}
            style={{ opacity: step === 1 ? 0.4 : 1 }}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            Back
          </button>
          {step < 3 ? (
            <button
              type="button"
              className="hud-btn hud-btn-primary"
              onClick={() => {
                if (step === 1 && !company.trim()) {
                  setErr('Enter a sample business name to continue.');
                  return;
                }
                if (step === 2 && selectedCaps.length === 0) {
                  setErr('Select at least one capability.');
                  return;
                }
                setErr('');
                setStep((s) => s + 1);
              }}
            >
              Next Step →
            </button>
          ) : (
            <button type="button" className="hud-btn hud-btn-primary" onClick={() => setSubmitted(true)}>
              <span>Generate Scope Preview</span>
              <Check size={14} />
            </button>
          )}
        </div>
      </div>
    </>
  );
}

/* --- 4. E-COMMERCE STOREFRONT & CHECKOUT --- */
function EcommerceDemo() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [swatches, setSwatches] = useState({ p1: 0, p2: 0, p3: 0, p4: 0 });
  const [cart, setCart] = useState([{ id: 'p1', qty: 1, swatch: '#c9a97c' }]);
  const [checkoutName, setCheckoutName] = useState('');
  const [orderDone, setOrderDone] = useState(false);

  const visible = STORE_PRODUCTS.filter((p) => {
    const okCat = category === 'All' || p.category === category;
    const okQ = !query.trim() || p.name.toLowerCase().includes(query.trim().toLowerCase());
    return okCat && okQ;
  });

  const addToCart = (prod) => {
    setOrderDone(false);
    const chosen = prod.swatches[swatches[prod.id] || 0];
    setCart((prev) => {
      const existing = prev.find((c) => c.id === prod.id);
      if (existing) {
        return prev.map((c) => (c.id === prod.id ? { ...c, qty: c.qty + 1, swatch: chosen } : c));
      }
      return [...prev, { id: prod.id, qty: 1, swatch: chosen }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const subtotal = cart.reduce((sum, item) => {
    const p = STORE_PRODUCTS.find((x) => x.id === item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
  const shipping = subtotal > 180 || subtotal === 0 ? 0 : 12;

  return (
    <>
      <div className="demo-section-head">
        <div>
          <h2>E-Commerce Storefront &amp; Cart</h2>
          <p>Filter products, pick finish swatches, adjust cart quantities, and test checkout.</p>
        </div>
        <div className="demo-pill-row">
          {['All', 'Audio', 'Workspace', 'Lighting'].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`demo-seg-btn ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="demo-shop-layout">
        <div>
          <input
            type="text"
            className="demo-input"
            style={{ width: '100%', marginBottom: '0.75rem' }}
            placeholder="Search products..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="demo-product-grid">
            {visible.map((p) => (
              <div key={p.id} className="demo-product-card">
                <div className="demo-product-art" style={{ background: p.bg }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'rgba(255,255,255,0.75)' }}>
                    {p.category.toUpperCase()}
                  </span>
                  <span style={{ fontWeight: 600, color: '#fff' }}>${p.price}</span>
                </div>
                <div className="demo-product-info">
                  <strong style={{ fontSize: '0.88rem' }}>{p.name}</strong>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="demo-swatches">
                      {p.swatches.map((hex, i) => (
                        <button
                          key={hex}
                          type="button"
                          className={`demo-swatch ${(swatches[p.id] || 0) === i ? 'is-selected' : ''}`}
                          style={{ background: hex }}
                          aria-label={`Select color ${hex}`}
                          onClick={() => setSwatches((s) => ({ ...s, [p.id]: i }))}
                        />
                      ))}
                    </div>
                    <button type="button" className="zone-compact-btn is-accent" onClick={() => addToCart(p)}>
                      + Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="demo-surface">
          <div className="demo-kpi-label" style={{ marginBottom: '0.5rem' }}>Live Cart ({cart.reduce((a, b) => a + b.qty, 0)})</div>
          {orderDone ? (
            <div style={{ padding: '1rem 0', textAlign: 'center' }}>
              <Check size={22} color="#7cc9a0" />
              <p style={{ margin: '0.4rem 0 0', fontSize: '0.86rem', color: 'var(--ink-primary)' }}>
                Demo order confirmed for {checkoutName || 'Guest'}!
              </p>
              <button type="button" className="hud-btn" style={{ marginTop: '0.8rem' }} onClick={() => { setOrderDone(false); setCart([]); }}>
                Start New Order
              </button>
            </div>
          ) : (
            <>
              {cart.length === 0 && (
                <p className="dossier-live-note" style={{ margin: '0.7rem 0' }}>Your cart is empty. Add an item to test checkout.</p>
              )}
              {cart.map((item) => {
                const p = STORE_PRODUCTS.find((x) => x.id === item.id);
                if (!p) return null;
                return (
                  <div key={item.id} className="demo-cart-row">
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.8rem' }}>{p.name}</strong>
                      <span style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}>${p.price * item.qty}</span>
                    </div>
                    <div className="demo-qty">
                      <button type="button" onClick={() => updateQty(item.id, -1)} aria-label="Decrease quantity"><Minus size={11} /></button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => updateQty(item.id, 1)} aria-label="Increase quantity"><Plus size={11} /></button>
                      <button type="button" onClick={() => updateQty(item.id, -item.qty)} aria-label="Remove item"><Trash2 size={11} /></button>
                    </div>
                  </div>
                );
              })}

              <div className="demo-cart-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping}`}</span></div>
              <div className="demo-cart-row"><strong>Total</strong><strong>${subtotal + shipping}</strong></div>

              <form
                style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.8rem' }}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (cart.length > 0) setOrderDone(true);
                }}
              >
                <input
                  type="text"
                  className="demo-input"
                  placeholder="Recipient name (demo)"
                  value={checkoutName}
                  onChange={(e) => setCheckoutName(e.target.value)}
                />
                <button
                  type="submit"
                  className="hud-btn hud-btn-primary"
                  disabled={cart.length === 0}
                  style={{ justifyContent: 'center', opacity: cart.length === 0 ? 0.5 : 1 }}
                >
                  Place Demo Order
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
}

/* --- 5. AI ASSISTANT & WORKFLOW RUNNER --- */
function AiWorkflowDemo() {
  const [subTab, setSubTab] = useState('assistant');
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Ask how websites, dashboards, or automation can simplify your operations—or pick a quick question below.' },
  ]);
  const [prompt, setPrompt] = useState('');
  const streamTimerRef = useRef(null);

  const [enabledSteps, setEnabledSteps] = useState({ wf1: true, wf2: true, wf3: true, wf4: true, wf5: true });
  const [wfState, setWfState] = useState({});
  const [wfRunning, setWfRunning] = useState(false);
  const wfTimersRef = useRef([]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) clearInterval(streamTimerRef.current);
      wfTimersRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  const sendPrompt = (text) => {
    const clean = text.trim();
    if (!clean) return;
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);

    const fullReply =
      AI_RESPONSES[clean] ||
      `Great question about "${clean}".\nWe map the exact bottleneck first, connect the right APIs or assistant tools, and ship a maintainable version your team can trust—sample assistant demo.`;

    setMessages((prev) => [...prev, { role: 'user', text: clean }, { role: 'assistant', text: '' }]);
    setPrompt('');

    const words = fullReply.split(' ');
    let idx = 0;
    streamTimerRef.current = window.setInterval(() => {
      idx += 2;
      const chunk = words.slice(0, idx).join(' ');
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = { role: 'assistant', text: chunk };
        return next;
      });
      if (idx >= words.length) {
        clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
      }
    }, 35);
  };

  const runWorkflow = () => {
    wfTimersRef.current.forEach((t) => clearTimeout(t));
    wfTimersRef.current = [];
    setWfRunning(true);
    setWfState({});

    const activeList = WORKFLOW_DEFS.filter((w) => enabledSteps[w.id]);
    activeList.forEach((step, idx) => {
      const t1 = window.setTimeout(() => {
        setWfState((prev) => ({ ...prev, [step.id]: 'running' }));
      }, idx * 520);
      const t2 = window.setTimeout(() => {
        setWfState((prev) => ({ ...prev, [step.id]: 'done' }));
        if (idx === activeList.length - 1) setWfRunning(false);
      }, idx * 520 + 420);
      wfTimersRef.current.push(t1, t2);
    });
    if (activeList.length === 0) setWfRunning(false);
  };

  return (
    <>
      <div className="demo-section-head">
        <div>
          <h2>AI Assistant &amp; Workflow Runner</h2>
          <p>Test streaming assistant replies or run a live multi-step business automation sequence.</p>
        </div>
        <div className="demo-pill-row">
          <button type="button" className={`demo-seg-btn ${subTab === 'assistant' ? 'is-active' : ''}`} onClick={() => setSubTab('assistant')}>AI Assistant</button>
          <button type="button" className={`demo-seg-btn ${subTab === 'workflow' ? 'is-active' : ''}`} onClick={() => setSubTab('workflow')}>Workflow Runner</button>
        </div>
      </div>

      {subTab === 'assistant' ? (
        <>
          <div className="demo-chip-grid">
            {AI_STARTERS.map((q) => (
              <button key={q} type="button" className="zone-compact-btn" onClick={() => sendPrompt(q)}>
                {q}
              </button>
            ))}
          </div>
          <div className="demo-chat-log">
            {messages.map((m, i) => (
              <div key={i} className={`demo-bubble ${m.role}`}>{m.text || '…'}</div>
            ))}
          </div>
          <form style={{ display: 'flex', gap: '0.55rem' }} onSubmit={(e) => { e.preventDefault(); sendPrompt(prompt); }}>
            <input
              type="text"
              className="demo-input"
              placeholder="Ask a question about workflows, dashboards, or websites..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <button type="submit" className="hud-btn hud-btn-primary">
              <Send size={13} />
              <span>Send</span>
            </button>
          </form>
        </>
      ) : (
        <div className="demo-surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="demo-workflow-list">
            {WORKFLOW_DEFS.map((w) => {
              const st = wfState[w.id];
              return (
                <div key={w.id} className={`demo-wf-step ${st === 'running' ? 'is-running' : st === 'done' ? 'is-done' : ''}`}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={enabledSteps[w.id]}
                      onChange={() => setEnabledSteps((prev) => ({ ...prev, [w.id]: !prev[w.id] }))}
                      style={{ accentColor: '#f58220' }}
                    />
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.84rem' }}>{w.title}</strong>
                      <span style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{w.detail}</span>
                    </div>
                  </label>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', textTransform: 'uppercase', color: st === 'done' ? '#8de2b5' : st === 'running' ? '#ffd0a1' : 'var(--ink-muted)' }}>
                    {!enabledSteps[w.id] ? 'Skipped' : st || 'Ready'}
                  </span>
                </div>
              );
            })}
          </div>
          <button type="button" className="hud-btn hud-btn-primary" disabled={wfRunning} onClick={runWorkflow} style={{ alignSelf: 'flex-start' }}>
            <Play size={13} />
            <span>{wfRunning ? 'Running Sequence…' : 'Run Workflow Demo'}</span>
          </button>
        </div>
      )}
    </>
  );
}

/* --- 6. CLOUD DEPLOYMENT CONSOLE --- */
function CloudConsoleDemo() {
  const [env, setEnv] = useState('production');
  const [backupFreq, setBackupFreq] = useState('Daily');
  const [stageStatus, setStageStatus] = useState({});
  const [deploying, setDeploying] = useState(false);
  const [logs, setLogs] = useState([
    { cls: '', text: '[ready] Connected to preview deployment console.' },
    { cls: 'log-ok', text: '[ok] Domain & HTTPS status healthy · Backup policy: Daily.' },
  ]);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => timersRef.current.forEach((t) => clearTimeout(t));
  }, []);

  const triggerDeploy = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    setDeploying(true);
    setStageStatus({});
    setLogs([{ cls: 'log-warn', text: `[start] Initiating ${env} release pipeline...` }]);

    DEPLOY_STAGES.forEach((st, idx) => {
      const t1 = window.setTimeout(() => {
        setStageStatus((p) => ({ ...p, [st.id]: 'running' }));
      }, idx * 540);
      const t2 = window.setTimeout(() => {
        setStageStatus((p) => ({ ...p, [st.id]: 'done' }));
        setLogs((prev) => [...prev, { cls: 'log-ok', text: `[${st.id}] ${st.log}` }]);
        if (idx === DEPLOY_STAGES.length - 1) {
          setLogs((prev) => [...prev, { cls: 'log-ok', text: `[done] ${env.toUpperCase()} release complete (${backupFreq} backup active).` }]);
          setDeploying(false);
        }
      }, idx * 540 + 440);
      timersRef.current.push(t1, t2);
    });
  };

  return (
    <>
      <div className="demo-section-head">
        <div>
          <h2>Cloud Deployment &amp; Care Console</h2>
          <p>Switch environments, update backup policy, and run a zero-downtime release preview.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div className="demo-pill-row">
            {['production', 'staging'].map((e) => (
              <button key={e} type="button" className={`demo-seg-btn ${env === e ? 'is-active' : ''}`} onClick={() => setEnv(e)}>
                {e}
              </button>
            ))}
          </div>
          <div className="demo-pill-row">
            {['Daily', 'Hourly'].map((b) => (
              <button key={b} type="button" className={`demo-seg-btn ${backupFreq === b ? 'is-active' : ''}`} onClick={() => setBackupFreq(b)}>
                {b} Backup
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="demo-stage-grid">
        {DEPLOY_STAGES.map((st, idx) => {
          const s = stageStatus[st.id];
          return (
            <div key={st.id} className={`demo-stage-card ${s === 'running' ? 'is-running' : s === 'done' ? 'is-done' : ''}`}>
              <div style={{ marginBottom: '0.3rem', opacity: 0.7 }}>0{idx + 1}</div>
              <div>{st.label}</div>
            </div>
          );
        })}
      </div>

      <div className="demo-terminal">
        {logs.map((l, i) => (
          <div key={i} className={l.cls}>{l.text}</div>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--ink-muted)' }}>
          ENVIRONMENT: {env.toUpperCase()} · BACKUPS: {backupFreq.toUpperCase()} · HTTPS ENABLED
        </span>
        <button type="button" className="hud-btn hud-btn-primary" disabled={deploying} onClick={triggerDeploy}>
          <Play size={13} />
          <span>{deploying ? 'Deploying…' : `Deploy to ${env}`}</span>
        </button>
      </div>
    </>
  );
}

/* === MAIN INTERACTIVE DEMO MODAL === */
export default function InteractiveDemoModal({
  activeDemoId,
  onChangeDemo,
  onClose,
  onContinueToBrief,
}) {
  if (!activeDemoId) return null;

  return (
    <div
      id="modal-interactive-demo"
      className="demo-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive capability demo studio"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="demo-window">
        <div className="demo-chrome">
          <div className="demo-chrome-left">
            <div className="demo-dots" aria-hidden="true"><span /><span /><span /></div>
            <span className="demo-chrome-title">Interactive Capability Demo · Ivirral Technologies</span>
          </div>
          <button
            id="btn-close-demo"
            type="button"
            className="dossier-close"
            onClick={onClose}
            aria-label="Close interactive demo"
          >
            <X size={15} />
          </button>
        </div>

        <div className="demo-tabs" role="tablist" aria-label="Choose an interactive demo">
          {DEMO_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                id={`demo-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeDemoId === tab.id}
                className={`demo-tab ${activeDemoId === tab.id ? 'is-active' : ''}`}
                onClick={() => onChangeDemo(tab.id)}
              >
                <Icon size={13} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="demo-body">
          {activeDemoId === 'dashboard' && <DashboardDemo />}
          {activeDemoId === 'login' && <LoginPortalDemo />}
          {activeDemoId === 'form' && <SmartFormDemo onContinueToBrief={onContinueToBrief} />}
          {activeDemoId === 'ecommerce' && <EcommerceDemo />}
          {activeDemoId === 'ai-playground' && <AiWorkflowDemo />}
          {activeDemoId === 'cloud-console' && <CloudConsoleDemo />}
        </div>
      </div>
    </div>
  );
}
