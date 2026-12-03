// Shared sample data and renderers for the Accountable mockups.
// Each mockup page styles the markup produced here in its own way.
(function () {
  const C = {
    sea: '#06D6A0', seaInk: '#037A5C',
    mari: '#FFC145', mariInk: '#8A5A00',
    coral: '#F78C6B', coralInk: '#B4451F',
    cer: '#118AB2', cerInk: '#0D6E8E',
    rasp: '#EF476F', raspInk: '#B3173D', raspTint: '#FDE3EA',
    mid: '#073B4C', mist: '#CDD8DB', neutral: '#DAE2E4',
    page: '#F0F4F5', grid: '#E3EAEC', muted: '#5B7782',
  };
  const TODAY = new Date(2026, 11, 3);

  const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const usdK = (n) => {
    if (n < 1000) return '$' + n;
    const k = n / 1000;
    return '$' + (Number.isInteger(k) ? k : k.toFixed(1)) + 'k';
  };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDate = (s) => {
    const d = parse(s);
    return MONTHS[d.getMonth()] + ' ' + d.getDate() + (d.getFullYear() !== 2026 ? ', ' + d.getFullYear() : '');
  };

  const STAGES = [
    { key: 'new', name: 'New', color: C.neutral, ink: C.mid, chipText: C.mid, open: true },
    { key: 'qualified', name: 'Qualified', color: C.sea, ink: C.seaInk, chipText: C.mid, open: true },
    { key: 'proposal', name: 'Proposal', color: C.mari, ink: C.mariInk, chipText: C.mid, open: true },
    { key: 'negotiation', name: 'Negotiation', color: C.coral, ink: C.coralInk, chipText: C.mid, open: true },
    { key: 'won', name: 'Won', color: C.cer, ink: C.cerInk, chipText: '#fff', open: false },
    { key: 'lost', name: 'Lost', color: C.rasp, ink: C.raspInk, chipText: '#fff', open: false },
  ];

  const d = (name, org, value, prob, close) => ({ name, org, value, prob, close });
  const DEALS = {
    new: [
      d('Warehouse scanners', 'Halden Logistics', 18000, 10, '2027-02-12'),
      d('Analytics seats', 'Corvid Analytics', 14000, 10, '2027-02-20'),
      d('Catalogue reprint', 'Lumen Print Co.', 13000, 10, '2027-03-18'),
      d('Patient portal pilot', 'Brightwater Dental', 9500, 10, '2027-01-30'),
      d('Taproom POS refresh', 'Northpoint Brewing', 7500, 10, '2027-03-04'),
    ],
    qualified: [
      d('Fleet tracking', 'Tidewell Energy', 24000, 25, '2027-01-15'),
      d('Clinic scheduling', 'Pine Hollow Clinics', 19000, 25, '2027-02-06'),
      d('Retail kiosks', 'Granite Peak Outdoor', 16000, 25, '2027-01-22'),
      d('Showroom displays', 'Oakline Furniture', 11500, 25, '2026-11-28'),
      d('Supplier portal', 'Saltmarsh Foods', 14000, 25, '2027-03-10'),
    ],
    proposal: [
      d('Contract review tool', 'Marlow & Finch Legal', 22000, 50, '2026-12-18'),
      d('Cold-chain sensors', 'Saltmarsh Foods', 17500, 50, '2026-11-21'),
      d('Trail map printing', 'Granite Peak Outdoor', 19000, 50, '2026-12-30'),
      d('Annual support plan', 'Kestrel Software', 12500, 50, '2027-01-08'),
    ],
    negotiation: [
      d('Depot expansion', 'Halden Logistics', 31000, 75, '2026-12-12'),
      d('Dental imaging bundle', 'Brightwater Dental', 15500, 75, '2026-11-30'),
      d('Data warehouse setup', 'Corvid Analytics', 12000, 75, '2026-12-20'),
    ],
    won: [
      d('Label printer lease', 'Lumen Print Co.', 8000, 100, '2026-12-02'),
      d('Brewery website', 'Northpoint Brewing', 6000, 100, '2026-12-01'),
      d('Booking system', 'Pine Hollow Clinics', 21000, 100, '2026-11-18'),
      d('Security audit', 'Kestrel Software', 15000, 100, '2026-11-09'),
      d('Route planning', 'Halden Logistics', 34500, 100, '2026-10-24'),
      d('Ergonomic seating', 'Oakline Furniture', 24000, 100, '2026-09-29'),
    ],
    lost: [
      d('Website rebuild', 'Saltmarsh Foods', 9000, 0, '2026-12-01'),
      d('Payroll add-on', 'Marlow & Finch Legal', 6500, 0, '2026-11-25'),
      d('Van leasing', 'Tidewell Energy', 21000, 0, '2026-11-12'),
      d('Menu boards', 'Northpoint Brewing', 10500, 0, '2026-10-15'),
    ],
  };

  const isLate = (stage, deal) => STAGES.find((s) => s.key === stage).open && parse(deal.close) < TODAY;
  const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const stageTotals = (key) => ({
    count: DEALS[key].length,
    value: sum(DEALS[key], (x) => x.value),
    expected: sum(DEALS[key], (x) => (x.value * x.prob) / 100),
  });
  const OPEN = STAGES.filter((s) => s.open);
  const openValue = sum(OPEN, (s) => stageTotals(s.key).value);
  const openExpected = sum(OPEN, (s) => stageTotals(s.key).expected);
  const openCount = sum(OPEN, (s) => stageTotals(s.key).count);

  const SERIES = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    revenue: [18500, 24000, 12000, 31500, 22000, 27000, 15500, 38000, 29000, 34500, 36000, 14000],
    won: [2, 3, 1, 3, 2, 2, 1, 3, 2, 1, 2, 2],
    lost: [1, 2, 2, 1, 3, 1, 2, 1, 2, 1, 2, 1],
  };

  const HEADLINE = {
    openValue, openExpected, openCount,
    wonThisMonth: 14000, wonLastMonth: 36000, dealsWonThisMonth: 2, dealsWonLastMonth: 2,
  };

  // Funnel: value at this stage or later, counting Won, leaving Lost out (spec concern 7).
  const FUNNEL = ['new', 'qualified', 'proposal', 'negotiation', 'won'].map((key, i, arr) => {
    const s = STAGES.find((x) => x.key === key);
    return { ...s, value: sum(arr.slice(i), (k) => stageTotals(k).value) };
  });

  const FOLLOWUPS = [
    { desc: 'Call back about imaging bundle pricing', kind: 'Deal', link: 'Dental imaging bundle', due: '2026-11-27' },
    { desc: 'Send revised proposal with sensor count', kind: 'Deal', link: 'Cold-chain sensors', due: '2026-11-30' },
    { desc: 'Check in after the trade show', kind: 'Contact', link: 'Priya Raman', due: '2026-12-01' },
    { desc: 'Confirm the depot site visit', kind: 'Deal', link: 'Depot expansion', due: '2026-12-04' },
    { desc: 'Share the clinic case study', kind: 'Contact', link: 'Tomas Lindqvist', due: '2026-12-08' },
    { desc: 'Send renewal reminder', kind: 'Deal', link: 'Annual support plan', due: '2026-12-11' },
    { desc: 'Intro call with the new operations lead', kind: 'Contact', link: 'Grace Okafor', due: '2026-12-15' },
  ];

  const ACTIVITY = [
    { type: 'stage', text: 'Moved from Negotiation to Won', on: 'Label printer lease', when: 'Dec 2, 4:10 PM', to: 'won' },
    { type: 'call', text: 'Agreed a date for the depot visit', on: 'Ana Duarte', when: 'Dec 2, 2:30 PM' },
    { type: 'email', text: 'Sent three pricing options', on: 'Contract review tool', when: 'Dec 2, 11:05 AM' },
    { type: 'stage', text: 'Moved from Proposal to Lost', on: 'Website rebuild', when: 'Dec 1, 5:45 PM', to: 'lost' },
    { type: 'stage', text: 'Moved from Negotiation to Won', on: 'Brewery website', when: 'Dec 1, 3:20 PM', to: 'won' },
    { type: 'note', text: 'Wants it to work with their current calendar', on: 'Clinic scheduling', when: 'Nov 30, 10:15 AM' },
    { type: 'call', text: 'Asked for a second showroom quote', on: 'Ben Achterberg', when: 'Nov 30, 9:40 AM' },
    { type: 'stage', text: 'Moved from Qualified to Proposal', on: 'Trail map printing', when: 'Nov 27, 4:00 PM', to: 'proposal' },
    { type: 'email', text: 'Sent supplier onboarding checklist', on: 'Supplier portal', when: 'Nov 26, 1:30 PM' },
    { type: 'note', text: 'Budget approved for next quarter', on: 'Marcus Bell', when: 'Nov 25, 11:00 AM' },
  ];

  const ICONS = {
    call: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    stage: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    pipeline: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
    deals: '<path d="M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4z"/><circle cx="7" cy="7" r="1.5"/>',
    contacts: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    orgs: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
  };
  const icon = (name, size = 16) =>
    `<svg class="i i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

  // ---------- Layout pieces ----------
  function renderSidebar(el, active, o = {}) {
    const items = [
      ['dashboard', 'Dashboard'], ['pipeline', 'Pipeline'], ['deals', 'Deals'],
      ['contacts', 'Contacts'], ['orgs', 'Organizations'],
    ];
    el.innerHTML = `
      <div class="brand">
        <div class="wordmark">Accountable</div>
        ${o.tagline === false ? '' : '<div class="tagline">Your deals, kept in order.</div>'}
      </div>
      <nav>${items.map(([k, label]) =>
        `<a class="nav-item${k === active ? ' active' : ''}" href="#">${icon(k, 18)}<span>${label}</span></a>`).join('')}
      </nav>`;
  }

  // ---------- Pipeline ----------
  function card(stage, deal, o) {
    const late = isLate(stage, deal);
    return `<article class="card${late ? ' late' : ''}" tabindex="0">
      <div class="card-top"><h4>${deal.name}</h4>${late ? '<span class="badge-late">Late</span>' : ''}</div>
      <div class="org">${deal.org}</div>
      <div class="card-meta">
        <span class="val mono">${usd(deal.value)}</span>
        <span class="prob mono">${deal.prob}%</span>
      </div>
      <div class="card-date"><span class="date-label">${STAGES.find((s) => s.key === stage).open ? 'Closes' : 'Closed'}</span> <span class="date mono">${fmtDate(deal.close)}</span></div>
      ${o.probBar ? `<div class="pbar"><i style="width:${deal.prob}%"></i></div>` : ''}
    </article>`;
  }

  function renderBoard(el, o = {}) {
    const maxVal = Math.max(...STAGES.map((s) => stageTotals(s.key).value));
    el.innerHTML = STAGES.map((s) => {
      const t = stageTotals(s.key);
      return `<section class="col col-${s.key}${s.open ? '' : ' closed'}" style="--stage:${s.color};--stage-ink:${s.ink};--chip-text:${s.chipText}">
        <header class="col-head">
          <div class="col-title"><span class="chip">${s.name}</span><span class="count mono">${t.count}</span>
            ${o.addInHead ? `<button class="icon-btn" aria-label="Add deal to ${s.name}">${icon('plus', 16)}</button>` : ''}</div>
          <div class="col-figs">
            <div><span class="fig-label">Total</span><span class="mono">${usd(t.value)}</span></div>
            ${s.open
              ? `<div><span class="fig-label">Expected</span><span class="mono">${usd(t.expected)}</span></div>`
              : '<div><span class="fig-label">Closed in last 90 days</span></div>'}
          </div>
          ${o.shareBar ? `<div class="share"><i style="width:${(t.value / maxVal) * 100}%"></i></div>` : ''}
        </header>
        <div class="cards">${DEALS[s.key].map((x) => card(s.key, x, o)).join('')}</div>
        ${o.addInHead ? '' : `<button class="add-deal">${icon('plus', 14)}Add deal</button>`}
      </section>`;
    }).join('');
  }

  // ---------- Lists ----------
  function renderFollowups(el, o = {}) {
    const overdue = FOLLOWUPS.filter((f) => parse(f.due) < TODAY);
    const upcoming = FOLLOWUPS.filter((f) => parse(f.due) >= TODAY);
    const daysLate = (f) => Math.round((TODAY - parse(f.due)) / 86400000);
    const item = (f, late) => `<li class="fu${late ? ' overdue' : ''}">
        <div class="fu-main">
          <div class="fu-desc">${f.desc}</div>
          <a class="fu-link" href="#">${f.kind}: ${f.link}</a>
        </div>
        <div class="fu-due mono">${late ? `${daysLate(f)}d overdue` : fmtDate(f.due)}</div>
        <button class="btn-done">${icon('check', 14)}Done</button>
      </li>`;
    el.innerHTML = `
      <div class="fu-group"><h3 class="fu-head late">Overdue <span class="mono">${overdue.length}</span></h3><ul>${overdue.map((f) => item(f, true)).join('')}</ul></div>
      <div class="fu-group"><h3 class="fu-head">Next 14 days <span class="mono">${upcoming.length}</span></h3><ul>${upcoming.slice(0, o.maxUpcoming || 9).map((f) => item(f, false)).join('')}</ul></div>`;
  }

  function renderActivity(el, o = {}) {
    const n = o.max || 10;
    el.innerHTML = `<ul>${ACTIVITY.slice(0, n).map((a) => {
      const st = a.to ? STAGES.find((s) => s.key === a.to) : null;
      return `<li class="act act-${a.type}">
        <span class="act-icon"${st ? ` style="--stage:${st.color};--stage-ink:${st.ink}"` : ''}>${icon(a.type, 15)}</span>
        <div class="act-main"><div class="act-text">${a.text}</div><a class="act-link" href="#">${a.on}</a></div>
        <div class="act-when mono">${a.when}</div>
      </li>`;
    }).join('')}</ul>`;
  }

  // ---------- Charts ----------
  let tip;
  function tooltip() {
    if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; document.body.appendChild(tip); }
    return tip;
  }
  function showTip(evt, html) {
    const t = tooltip();
    t.innerHTML = html; t.style.opacity = 1;
    t.style.left = evt.pageX + 14 + 'px'; t.style.top = evt.pageY - 10 + 'px';
  }
  const hideTip = () => { if (tip) tip.style.opacity = 0; };

  const niceMax = (v) => { const step = Math.pow(10, Math.floor(Math.log10(v))) / 2; return Math.ceil(v / step) * step; };
  const svg = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">${inner}</svg>`;
  const roundedBar = (x, y, w, h, r = 4) => {
    r = Math.min(r, h, w / 2);
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  };

  function lineChart(el, o = {}) {
    const W = el.clientWidth, H = o.height || 240;
    const p = { l: 52, r: 18, t: 14, b: 28 };
    const vals = SERIES.revenue, n = vals.length;
    const max = niceMax(Math.max(...vals));
    const x = (i) => p.l + (i * (W - p.l - p.r)) / (n - 1);
    const y = (v) => p.t + (1 - v / max) * (H - p.t - p.b);
    const ticks = [0, max / 4, max / 2, (3 * max) / 4, max];
    let g = ticks.map((t) => `<line x1="${p.l}" x2="${W - p.r}" y1="${y(t)}" y2="${y(t)}" stroke="${C.grid}"/>
      <text x="${p.l - 8}" y="${y(t) + 4}" text-anchor="end" class="ax mono">${usdK(t)}</text>`).join('');
    g += SERIES.labels.map((m, i) => `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" class="ax">${m}</text>`).join('');
    const pts = vals.map((v, i) => [x(i), y(v)]);
    const full = pts.slice(0, n - 1).map((q, i) => (i ? 'L' : 'M') + q.join(',')).join('');
    const color = o.color || C.seaInk;
    if (o.area) {
      g += `<defs><linearGradient id="ar-${el.id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.sea}" stop-opacity=".22"/><stop offset="1" stop-color="${C.sea}" stop-opacity="0"/></linearGradient></defs>
        <path d="${pts.map((q, i) => (i ? 'L' : 'M') + q.join(',')).join('')}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z" fill="url(#ar-${el.id})"/>`;
    }
    g += `<path d="${full}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
    // Current month is partial: dashed last segment.
    g += `<path d="M${pts[n - 2].join(',')}L${pts[n - 1].join(',')}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="4 4"/>`;
    g += `<circle cx="${pts[n - 1][0]}" cy="${pts[n - 1][1]}" r="4.5" fill="${color}" stroke="#fff" stroke-width="2"/>`;
    if (o.labelPeak) {
      const pi = vals.indexOf(Math.max(...vals.slice(0, n - 1)));
      g += `<circle cx="${pts[pi][0]}" cy="${pts[pi][1]}" r="4.5" fill="${color}" stroke="#fff" stroke-width="2"/>
        <text x="${pts[pi][0]}" y="${pts[pi][1] - 10}" text-anchor="middle" class="dl mono">${usd(vals[pi])}</text>`;
    }
    g += `<text x="${pts[n - 1][0] - 8}" y="${pts[n - 1][1] + 20}" text-anchor="end" class="dl">${usd(vals[n - 1])} so far</text>`;
    g += `<g class="cross" style="display:none"><line y1="${p.t}" y2="${H - p.b}" stroke="${C.mid}" stroke-opacity=".35"/><circle r="5" fill="${color}" stroke="#fff" stroke-width="2"/></g>`;
    g += `<rect class="hit" x="${p.l}" y="${p.t}" width="${W - p.l - p.r}" height="${H - p.t - p.b}" fill="transparent"/>`;
    el.innerHTML = svg(W, H, g);
    const s = el.querySelector('svg'), cross = s.querySelector('.cross');
    s.querySelector('.hit').addEventListener('mousemove', (e) => {
      const r = s.getBoundingClientRect();
      const i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - p.l) / (W - p.l - p.r)) * (n - 1))));
      cross.style.display = '';
      cross.querySelector('line').setAttribute('x1', x(i)); cross.querySelector('line').setAttribute('x2', x(i));
      cross.querySelector('circle').setAttribute('cx', x(i)); cross.querySelector('circle').setAttribute('cy', y(vals[i]));
      showTip(e, `<b>${SERIES.labels[i]} 2026${i === n - 1 ? ' (to date)' : ''}</b><span class="mono">${usd(vals[i])}</span> won`);
    });
    s.querySelector('.hit').addEventListener('mouseleave', () => { cross.style.display = 'none'; hideTip(); });
  }

  function wonLostChart(el, o = {}) {
    const W = el.clientWidth, H = o.height || 220;
    const p = { l: 30, r: 10, t: 12, b: 28 };
    const n = SERIES.labels.length;
    const max = Math.max(...SERIES.won, ...SERIES.lost) + 1;
    const band = (W - p.l - p.r) / n;
    const bw = Math.min(14, (band - 10) / 2);
    const y = (v) => p.t + (1 - v / max) * (H - p.t - p.b);
    let g = '';
    for (let t = 0; t <= max; t++) {
      g += `<line x1="${p.l}" x2="${W - p.r}" y1="${y(t)}" y2="${y(t)}" stroke="${C.grid}"/><text x="${p.l - 8}" y="${y(t) + 4}" text-anchor="end" class="ax mono">${t}</text>`;
    }
    SERIES.labels.forEach((m, i) => {
      const cx = p.l + band * i + band / 2;
      const won = SERIES.won[i], lost = SERIES.lost[i];
      g += `<g class="bar" data-i="${i}">
        <rect x="${p.l + band * i}" y="${p.t}" width="${band}" height="${H - p.t - p.b}" fill="transparent"/>
        <path d="${roundedBar(cx - bw - 1, y(won), bw, y(0) - y(won))}" fill="${C.cer}"/>
        <path d="${roundedBar(cx + 1, y(lost), bw, y(0) - y(lost))}" fill="${C.rasp}"/>
      </g><text x="${cx}" y="${H - 8}" text-anchor="middle" class="ax">${m}</text>`;
    });
    el.innerHTML = svg(W, H, g);
    el.querySelectorAll('.bar').forEach((b) => {
      const i = +b.dataset.i;
      b.addEventListener('mousemove', (e) => showTip(e, `<b>${SERIES.labels[i]} 2026</b><span><i class="sw" style="background:${C.cer}"></i>Won <span class="mono">${SERIES.won[i]}</span></span><span><i class="sw" style="background:${C.rasp}"></i>Lost <span class="mono">${SERIES.lost[i]}</span></span>`));
      b.addEventListener('mouseleave', hideTip);
    });
  }

  function funnelChart(el, o = {}) {
    const W = el.clientWidth;
    const rowH = o.rowHeight || 34, gap = 6, labelW = o.labelWidth || 96, valW = 78;
    const H = FUNNEL.length * (rowH + gap) - gap;
    const max = FUNNEL[0].value;
    const plotW = W - labelW - valW;
    let g = '';
    FUNNEL.forEach((f, i) => {
      const w = Math.max(6, (f.value / max) * plotW);
      const x = o.centered ? labelW + (plotW - w) / 2 : labelW;
      const yy = i * (rowH + gap);
      g += `<g class="fbar" data-i="${i}">
        <rect x="0" y="${yy}" width="${W}" height="${rowH}" fill="transparent"/>
        <text x="0" y="${yy + rowH / 2 + 4}" class="lab">${f.name}</text>
        <rect x="${x}" y="${yy}" width="${w}" height="${rowH}" rx="4" fill="${f.color}"/>
        <text x="${W}" y="${yy + rowH / 2 + 4}" text-anchor="end" class="val mono">${usdK(f.value)}</text>
      </g>`;
    });
    el.innerHTML = svg(W, H, g);
    el.querySelectorAll('.fbar').forEach((b) => {
      const f = FUNNEL[+b.dataset.i];
      b.addEventListener('mousemove', (e) => showTip(e, `<b>Reached ${f.name}</b><span class="mono">${usd(f.value)}</span><span class="sub">${f.key === 'won' ? 'Won in last 90 days' : 'At this stage or later, incl. won'}</span>`));
      b.addEventListener('mouseleave', hideTip);
    });
  }

  function stackedBar(el, o = {}) {
    const W = el.clientWidth, barH = o.barHeight || 28;
    const segs = OPEN.map((s) => ({ ...s, ...stageTotals(s.key) }));
    const total = sum(segs, (s) => s.value);
    const gap = 2, usable = W - gap * (segs.length - 1);
    let x = 0, g = '';
    segs.forEach((s, i) => {
      const w = (s.value / total) * usable;
      g += `<g class="seg" data-i="${i}"><rect x="${x}" y="0" width="${w}" height="${barH}" rx="${i === 0 || i === segs.length - 1 ? 4 : 0}" fill="${s.color}"/>
        ${o.inlineLabels ? `<text x="${x + 8}" y="${barH / 2 + 4}" class="seg-in mono">${usdK(s.value)}</text>` : ''}</g>`;
      x += w + gap;
    });
    el.innerHTML = svg(W, barH, g) + (o.legend === false ? '' : `<ul class="seg-legend">${segs.map((s) =>
      `<li><i class="sw" style="background:${s.color}"></i><span class="nm">${s.name}</span><span class="mono v">${usd(s.value)}</span><span class="mono c">${s.count} deals</span></li>`).join('')}</ul>`);
    el.querySelectorAll('.seg').forEach((b) => {
      const s = segs[+b.dataset.i];
      b.addEventListener('mousemove', (e) => showTip(e, `<b>${s.name}</b><span class="mono">${usd(s.value)}</span><span class="sub">${s.count} deals, expected ${usd(s.expected)}</span>`));
      b.addEventListener('mouseleave', hideTip);
    });
  }

  function sparkline(el, vals, color) {
    const W = el.clientWidth, H = el.clientHeight || 36;
    const max = Math.max(...vals), min = Math.min(...vals);
    const x = (i) => 2 + (i * (W - 4)) / (vals.length - 1);
    const y = (v) => 3 + (1 - (v - min) / (max - min)) * (H - 6);
    el.innerHTML = svg(W, H, `<path d="${vals.map((v, i) => (i ? 'L' : 'M') + x(i) + ',' + y(v)).join('')}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="${x(vals.length - 1)}" cy="${y(vals[vals.length - 1])}" r="3" fill="${color}"/>`);
  }

  window.ACC = {
    C, STAGES, DEALS, SERIES, HEADLINE, FUNNEL, FOLLOWUPS, ACTIVITY, OPEN,
    usd, usdK, fmtDate, icon, stageTotals,
    renderSidebar, renderBoard, renderFollowups, renderActivity,
    lineChart, wonLostChart, funnelChart, stackedBar, sparkline,
  };
})();
