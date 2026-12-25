/* PHONEDATA gallery controller
   No dependencies. All content comes from window.PHONEDATA in assets/data.js. */
(() => {
  'use strict';
  const D = window.PHONEDATA;
  if (!D) {
    document.body.innerHTML = '<p style="padding:2rem;font-family:monospace">PHONEDATA data failed to load. Check assets/data.js.</p>';
    return;
  }

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const WORLD = { w: 1780, h: 980 };
  const VIEWS = ['wall', 'examine', 'timeline', 'catalogue'];
  const VIEW_TITLES = { wall: 'Evidence wall', examine: 'Document examination', timeline: 'Timeline', catalogue: 'Archive catalogue' };
  const STATE_LABELS = ['Unprocessed', 'In progress', 'Transcribed', 'Reviewed', 'Needs verification'];
  const CAT_LABELS = { protest: 'Protest', niharika: 'Niharika', kasar: 'Kasar', xd: 'XD Club', placement: 'Placement', cognition: 'COGNITION', study: 'Study & NTCC', archive: 'Archive', other: 'Other' };
  const KIND_LABEL = { photo: 'Photograph', poster: 'Poster', voice: 'Voice note', note: 'Vault note', software: 'Build record', card: 'Index card', folder: 'Folder', document: 'Document', chat: 'Chat export' };
  const ICON = {
    close: '<svg class="i" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ext: '<svg class="i" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>'
  };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let reduced = !!reduceQuery.matches;
  // GitHub Pages copy: raw archive files are not in the repo, so source buttons explain that instead of opening a dead path.
  const PUBLIC_MIRROR = /\.github\.io$/i.test(location.hostname) || location.search.includes('mirror=1');

  const objById = new Map(D.objects.map(o => [o.id, o]));
  const docById = new Map(D.documents.map(d => [d.id, d]));
  const relById = new Map(D.relationships.map(r => [r.id, r]));
  const docByObject = new Map(D.documents.map(d => [d.objectId, d]));

  const state = {
    view: 'wall',
    focus: null,
    thread: null,
    panelOpen: false,
    threadFilters: { documented: true, series: true, inferred: true },
    examine: D.documents[0].id,
    timelineCat: 'all',
    timelineSpan: null,
    cat: { q: '', type: 'all', state: 'all', sort: 'date-desc' },
    searchMatches: []
  };

  /* ------------------------------------------------------------ helpers */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const fmtNum = n => Number(n).toLocaleString('en-US');
  const isNarrow = () => window.matchMedia('(max-width: 860px)').matches;
  function fmtDate(iso) {
    if (!iso) return 'Undated';
    const p = iso.split('-').map(Number);
    return `${p[2]} ${MONTHS[p[1] - 1]} ${p[0]}`;
  }
  function fmtMonth(iso) {
    const p = iso.split('-').map(Number);
    return `${MONTHS_LONG[p[1] - 1]} ${p[0]}`;
  }
  function dayParts(iso) {
    const p = iso.split('-').map(Number);
    return { day: String(p[2]).padStart(2, '0'), mon: MONTHS[p[1] - 1], year: p[0], ym: `${p[0]}-${String(p[1]).padStart(2, '0')}` };
  }
  function dayDiff(a, b) { return Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 864e5); }
  const srSay = msg => { const el = $('#sr-live'); if (el) el.textContent = msg; };

  /* ------------------------------------------------------------ references */
  const topbar = $('#topbar');
  const workspace = $('#workspace');
  const stage = $('#wall-stage');
  const world = $('#wall-world');
  const svgThreads = $('#wall-threads');
  const objectsEl = $('#wall-objects');
  const insp = $('#inspector');
  const scrim = $('#scrim');
  const searchDialog = $('#search-dialog');
  const keysDialog = $('#keys-dialog');
  let wallEls = new Map();
  let lastTrigger = null;
  let closeTimer = 0;
  let toastTimer = 0;

  /* ------------------------------------------------------------ wall objects */
  function faceHTML(o) {
    const code = `<span class="ev__code"><i class="sdot sdot--${slug(o.status)}" aria-hidden="true"></i>${o.code}</span>`;
    const note = o.annotation ? `<span class="ev__note">${esc(o.annotation)}</span>` : '';
    const shortDate = o.date ? fmtDate(o.date) : 'No date';
    switch (o.kind) {
      case 'photo':
        return `<span class="print"><img src="${o.thumb}" alt="" loading="lazy" decoding="async" width="760" height="570"><span class="print__cap"><span>${esc(o.short)}</span><small>${esc(shortDate)}</small></span></span>${code}${note}`;
      case 'poster':
        return `<span class="print"><img src="${o.thumb}" alt="" loading="lazy" decoding="async" width="620" height="877"><span class="print__cap"><span>${esc(o.short)}</span><small>shared 17 Feb</small></span></span>${code}${note}`;
      case 'software':
        return `<span class="build"><span class="build__shot"><img src="${o.thumb}" alt="" loading="lazy" decoding="async"></span><span class="build__label"><span class="kind">${esc(o.status)} · captured preview</span><strong>${esc(o.title)}</strong><span class="build__meta">${esc(o.face.join(' · '))}</span></span></span>${code}${note}`;
      case 'voice':
        return `<span class="voice"><span class="voice__head"><span>Voice note · opus</span><span>${esc(shortDate)}</span></span><strong class="voice__title">${esc(o.face[1] || 'Four minute monologue')}</strong><span class="voice__quote">"I reached Sansad Marg at the very beginning."</span><span class="voice__row"><span class="stamp">Transcript only</span><span>TurboScribe .txt</span></span></span>${note}`;
      case 'note':
      case 'document':
        return `<span class="paper"><span class="paper__head"><span>${o.kind === 'note' ? 'Vault note' : 'Document'} · Markdown</span><span class="paper__code"><i class="sdot sdot--${slug(o.status)}" aria-hidden="true"></i>${o.code}</span></span><strong class="paper__title">${esc(o.title)}</strong><span class="paper__lede">${esc(o.face.slice(1).join('\n'))}</span><span class="paper__foot"><span>${o.examine ? 'Examine' : 'Source'}</span><span>${esc(o.short)}</span></span></span>${note}`;
      case 'chat':
        return `<span class="slip"><span class="slip__head"><span>WhatsApp export · txt</span><span>${o.code}</span></span><span class="slip__big">66,591</span><span class="slip__lines">${esc(o.face.slice(2).join('\n'))}</span><span class="slip__foot">00-INDEX / nihari-sep-dec / txt</span></span>${note}`;
      case 'folder':
        return `<span class="folder"><span class="folder__body"><span class="folder__eyebrow">Folder · ${o.code}</span><strong class="folder__title">${esc(o.title)}</strong><span class="folder__lines">${esc(o.face.slice(0, 3).join('\n'))}</span></span>${note}</span>`;
      case 'card':
      default:
        return `<span class="card"><span class="card__eyebrow">${esc(o.face[0])}</span><strong class="card__title">${esc(o.title)}</strong><span class="card__lines">${esc(o.face.slice(1, 4).join('\n'))}</span>${code}</span>${note}`;
    }
  }

  function renderWallObjects() {
    objectsEl.innerHTML = D.objects.map(o => {
      const w = o.wall;
      const label = `${o.code}. ${o.title}. ${o.kind}. Transcription state ${o.status}. Open inspector.`;
      return `<button type="button" class="ev ev--${o.kind}" data-id="${o.id}" style="--x:${w.x}px;--y:${w.y}px;--w:${w.w}px;--rot:${w.rot}deg;--z:${w.z}" aria-label="${esc(label)}" aria-pressed="false"><span class="ev__face">${faceHTML(o)}</span><span class="ev__pin" style="left:${w.pin[0] * 100}%;top:${w.pin[1] * 100}%" aria-hidden="true"></span></button>`;
    }).join('');
    wallEls = new Map(D.objects.map(o => [o.id, $(`.ev[data-id="${o.id}"]`, objectsEl)]));
  }

  function pinPoint(o) {
    const el = wallEls.get(o.id);
    return { x: el.offsetLeft + el.offsetWidth * (o.wall.pin[0] / 100), y: el.offsetTop + el.offsetHeight * (o.wall.pin[1] / 100) };
  }

  function renderThreads() {
    if (!wallEls.size) return;
    const parts = [];
    D.relationships.forEach((r, i) => {
      const a = pinPoint(objById.get(r.from));
      const b = pinPoint(objById.get(r.to));
      const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
      const sag = Math.max(18, Math.min(84, dist * 0.14)) * (0.9 + (i % 3) * 0.08);
      const cx = (a.x + b.x) / 2 + (-dy / dist) * sag;
      const cy = (a.y + b.y) / 2 + (dx / dist) * sag;
      const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      parts.push(`<g class="tgrp" data-rel="${r.id}"><path class="thread-hit" d="${d}"></path><path class="thread thread--${r.type}" d="${d}"></path></g>`);
    });
    svgThreads.innerHTML = parts.join('');
    applyThreadState();
  }

  function applyThreadState() {
    $$('.tgrp', svgThreads).forEach(g => {
      const r = relById.get(g.dataset.rel);
      if (!r) return;
      const on = !!state.threadFilters[r.type];
      g.classList.toggle('is-off', !on);
      const vis = g.querySelector('.thread');
      let lit = false, dim = false;
      if (on) {
        if (state.thread) { lit = r.id === state.thread; dim = !lit; }
        else if (state.focus) { lit = r.from === state.focus || r.to === state.focus; dim = !lit; }
      }
      vis.classList.toggle('is-lit', lit);
      vis.classList.toggle('is-dim', dim);
    });
  }

  function updateWallSelection() {
    wallEls.forEach((el, id) => {
      const sel = id === state.focus;
      el.classList.toggle('is-selected', sel);
      el.setAttribute('aria-pressed', sel ? 'true' : 'false');
    });
    applyThreadState();
  }

  /* ------------------------------------------------------------ camera */
  const cam = { x: 0, y: 0, s: 0.8, tx: 0, ty: 0, ts: 0.8 };
  const MIN_S = 0.18, MAX_S = 2.4, KEEP = 110;
  let camRaf = 0, camLast = 0, pctShown = -1, miniDrag = false;

  function stageSize() { return { w: stage.clientWidth, h: stage.clientHeight }; }
  function panelPx() { return (!isNarrow() && state.panelOpen) ? 420 : 0; }
  function clampS(s) { return Math.max(MIN_S, Math.min(MAX_S, s)); }
  function clampT() {
    const { w, h } = stageSize(); if (!w || !h) return;
    const ww = WORLD.w * cam.ts, wh = WORLD.h * cam.ts;
    cam.tx = Math.min(w - KEEP, Math.max(KEEP - ww, cam.tx));
    cam.ty = Math.min(h - KEEP, Math.max(KEEP - wh, cam.ty));
  }
  function applyCam() {
    world.style.transform = `translate3d(${cam.x.toFixed(2)}px,${cam.y.toFixed(2)}px,0) scale(${cam.s.toFixed(4)})`;
    const pct = Math.round(cam.s * 100);
    if (pct !== pctShown) { pctShown = pct; const out = $('#zoom-pct'); if (out) out.textContent = pct + '%'; }
    drawMinimap();
  }
  function snapCam() {
    if (camRaf) { cancelAnimationFrame(camRaf); camRaf = 0; }
    cam.x = cam.tx; cam.y = cam.ty; cam.s = cam.ts; camLast = 0;
    applyCam();
  }
  function kickCam() {
    if (reduced) { snapCam(); return; }
    if (!camRaf) { camLast = 0; camRaf = requestAnimationFrame(tickCam); }
  }
  function tickCam(ts) {
    camRaf = 0;
    const dt = Math.min(48, camLast ? ts - camLast : 16); camLast = ts;
    const k = 1 - Math.exp(-dt / 1000 * 13);
    cam.x += (cam.tx - cam.x) * k;
    cam.y += (cam.ty - cam.y) * k;
    cam.s += (cam.ts - cam.s) * k;
    const done = Math.abs(cam.tx - cam.x) < 0.35 && Math.abs(cam.ty - cam.y) < 0.35 && Math.abs(cam.ts - cam.s) < 0.0008;
    if (done) { cam.x = cam.tx; cam.y = cam.ty; cam.s = cam.ts; }
    applyCam();
    if (!done && state.view === 'wall') camRaf = requestAnimationFrame(tickCam);
  }
  function contentBounds() {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    wallEls.forEach(el => {
      x1 = Math.min(x1, el.offsetLeft); y1 = Math.min(y1, el.offsetTop);
      x2 = Math.max(x2, el.offsetLeft + el.offsetWidth); y2 = Math.max(y2, el.offsetTop + el.offsetHeight);
    });
    if (!isFinite(x1)) return { x: 0, y: 0, w: WORLD.w, h: WORLD.h };
    const padX = 18, padTop = 16, padBottom = 30;
    return { x: x1 - padX, y: y1 - padTop, w: (x2 - x1) + padX * 2, h: (y2 - y1) + padTop + padBottom };
  }
  function fitCamera(instant) {
    const { w, h } = stageSize(); if (!w || !h) return;
    const b = contentBounds();
    const padX = w < 600 ? 14 : 28, padY = w < 600 ? 12 : 20;
    const s = Math.max(MIN_S, Math.min((w - padX * 2) / b.w, (h - padY * 2) / b.h));
    cam.ts = s;
    cam.tx = w / 2 - (b.x + b.w / 2) * s;
    cam.ty = h / 2 - (b.y + b.h / 2) * s;
    if (instant || reduced) snapCam(); else kickCam();
  }
  function zoomAt(px, py, factor) {
    const wx = (px - cam.tx) / cam.ts, wy = (py - cam.ty) / cam.ts;
    const ns = clampS(cam.ts * factor);
    cam.tx = px - wx * ns; cam.ty = py - wy * ns; cam.ts = ns;
    clampT();
    if (reduced) snapCam(); else kickCam();
  }
  function zoomCenter(factor) {
    const { w, h } = stageSize();
    zoomAt((w - panelPx()) / 2, h / 2, factor);
  }
  function centerOnPoint(wx, wy, opts = {}) {
    const { w, h } = stageSize(); if (!w || !h) return;
    const narrow = isNarrow();
    const targetS = clampS(opts.scale != null ? opts.scale : Math.max(cam.ts, narrow ? 0.56 : 0.92));
    let cx, cy;
    if (narrow) { cx = w / 2; cy = Math.min(86, Math.max(42, h * 0.12)); }
    else { cx = (w - (state.panelOpen ? panelPx() : 0)) / 2; cy = h * 0.5; }
    cam.ts = targetS; cam.tx = cx - wx * targetS; cam.ty = cy - wy * targetS;
    clampT();
    if (opts.instant || reduced) snapCam(); else kickCam();
  }
  function centerOnObject(id, opts = {}) {
    const el = wallEls.get(id); if (!el) return;
    centerOnPoint(el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2, opts);
  }

  /* minimap */
  function drawMinimap() {
    const canvas = $('#minimap'); if (!canvas || canvas.offsetParent === null) return;
    const cw = canvas.clientWidth || 142, ch = canvas.clientHeight || 78, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(cw * dpr)) { canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); }
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#f5efe3'; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(31,28,23,.18)'; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, cw - 1, ch - 1);
    const sx = cw / WORLD.w, sy = ch / WORLD.h;
    wallEls.forEach((el, id) => {
      const o = objById.get(id);
      ctx.fillStyle = id === state.focus ? '#c8471d' : (o.kind === 'photo' || o.kind === 'poster') ? '#2f2a23' : o.kind === 'software' ? '#6f6658' : '#9a9080';
      ctx.fillRect(el.offsetLeft * sx, el.offsetTop * sy, Math.max(4, el.offsetWidth * sx), Math.max(3, el.offsetHeight * sy));
    });
    const { w, h } = stageSize(); if (!w || !h) return;
    const vx = (-cam.x / cam.s) * sx, vy = (-cam.y / cam.s) * sy, vw = (w / cam.s) * sx, vh = (h / cam.s) * sy;
    ctx.fillStyle = 'rgba(31,28,23,.06)'; ctx.fillRect(vx, vy, vw, vh);
    ctx.strokeStyle = 'rgba(31,28,23,.7)'; ctx.lineWidth = 1; ctx.strokeRect(vx + 0.5, vy + 0.5, Math.max(2, vw - 1), Math.max(2, vh - 1));
  }
  function miniToWorld(e) {
    const r = $('#minimap').getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * WORLD.w, y: (e.clientY - r.top) / r.height * WORLD.h };
  }
  function miniJump(e) {
    const p = miniToWorld(e); const { w, h } = stageSize(); if (!w || !h) return;
    cam.tx = (w - panelPx()) / 2 - p.x * cam.ts; cam.ty = h / 2 - p.y * cam.ts;
    clampT(); kickCam();
  }

  /* ------------------------------------------------------------ inspector */
  function relListHTML(o) {
    const rels = D.relationships.filter(r => r.from === o.id || r.to === o.id);
    if (!rels.length) return '<p class="insp__small">No threads attach to this record.</p>';
    return '<div class="relrows">' + rels.map(r => {
      const otherId = r.from === o.id ? r.to : r.from;
      const other = objById.get(otherId);
      return `<button type="button" class="relrow" data-open-object="${otherId}"><span class="relrow__meta"><i class="tswatch tswatch--${r.type}" aria-hidden="true"></i>${esc(D.threads[r.type].label)} · ${r.id}</span><strong>${esc(other.title)}</strong><span class="relrow__why">${esc(r.label)}. ${esc(r.why)}</span><span class="relrow__ev">${esc(r.evidence)}</span></button>`;
    }).join('') + '</div>';
  }

  function objectPanelHTML(o) {
    const doc = docByObject.get(o.id);
    const rels = D.relationships.filter(r => r.from === o.id || r.to === o.id);
    const isFolder = !o.source.bytes;
    const kind = KIND_LABEL[o.kind] || o.kind;
    return `<div class="insp">
      <header class="insp__head">
        <div class="insp__top"><p class="insp__kicker">${esc(o.code)} · ${esc(kind)} · ${o.date ? esc(fmtDate(o.date)) : 'No reliable date'}</p><button type="button" class="iconbtn" data-insp-close aria-label="Close record sheet">${ICON.close}</button></div>
        <h2 id="insp-title">${esc(o.title)}</h2>
        <div class="insp__sub"><span class="statepill statepill--${slug(o.status)}">${esc(o.status)}</span>${rels.length ? `<span>${rels.length} relationship${rels.length === 1 ? '' : 's'}</span>` : ''}</div>
      </header>
      <div class="insp__body">
        ${(o.kind === 'photo' || o.kind === 'poster') && o.thumb ? `<figure class="insp__photo"><img src="${o.thumb}" alt="${esc(o.short)}" loading="lazy" decoding="async"></figure>` : ''}
        <p class="insp__summary">${esc(o.summary)}</p>
        <p class="insp__note"><b>Transcription</b> ${esc(o.statusNote)}</p>
        <div class="insp__actions">
          <a class="btn btn--primary" href="${o.source.href}" target="_blank" rel="noopener">Open source ${isFolder ? 'folder' : 'file'} ${ICON.ext}</a>
          ${doc ? `<button type="button" class="btn" data-go-examine="${doc.id}">Examine document</button>` : ''}
          ${state.view !== 'wall' ? `<button type="button" class="btn" data-goto-wall="${o.id}">Show on wall</button>` : ''}
        </div>
        ${o.kind === 'voice' ? (PUBLIC_MIRROR ? `<p class="insp__note"><b>Audio</b> The opus voice note stays in the local archive and is not included in this public copy.</p>` : `<audio class="insp__audio" controls preload="none" src="${o.source.href}">Audio controls are not available here. <a href="${o.source.href}">Open the original opus file</a>.</audio>`) : ''}
        <section class="inspsec"><h3>Facts</h3>
          <dl class="facts">${o.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        </section>
        <section class="inspsec"><h3>Date and provenance</h3>
          <div class="prov"><code>${esc(o.source.path)}</code><button type="button" class="copybtn" data-copy="${esc(o.source.path)}">Copy</button></div>
          <p class="insp__small">${esc(o.dateNote)}${o.source.bytes ? ` · ${fmtNum(o.source.bytes)} bytes` : ''}</p>
        </section>
        <section class="inspsec"><h3>Relationships <span>${rels.length}</span></h3>
          ${relListHTML(o)}
        </section>
        <p class="insp__tags">${o.tags.map(t => `#${esc(t)}`).join(' ')}</p>
      </div>
    </div>`;
  }

  function threadPanelHTML(r) {
    const a = objById.get(r.from), b = objById.get(r.to), t = D.threads[r.type];
    const kindNote = r.type === 'documented' ? 'Citation in a named archive source' : r.type === 'series' ? 'Shared folder, work log or dated run' : 'Analyst observation, no citation';
    return `<div class="insp">
      <header class="insp__head">
        <div class="insp__top"><p class="insp__kicker">Thread ${r.id} · ${esc(t.label)}</p><button type="button" class="iconbtn" data-insp-close aria-label="Close thread">${ICON.close}</button></div>
        <h2 id="insp-title">${esc(r.label)}</h2>
        <div class="insp__sub"><span class="relrow__meta"><i class="tswatch tswatch--${r.type}" aria-hidden="true"></i>${esc(t.label)}</span><span>${esc(kindNote)}</span></div>
      </header>
      <div class="insp__body">
        <div class="endpoints">
          <button type="button" class="endpointbtn" data-open-object="${a.id}"><span>${a.code} · ${esc(KIND_LABEL[a.kind] || a.kind)}</span><strong>${esc(a.title)}</strong></button>
          <button type="button" class="endpointbtn" data-open-object="${b.id}"><span>${b.code} · ${esc(KIND_LABEL[b.kind] || b.kind)}</span><strong>${esc(b.title)}</strong></button>
        </div>
        <div class="thread-explain"><p>${esc(r.why)}</p><p>${esc(t.note)}</p></div>
        <section class="inspsec"><h3>Where this comes from</h3>
          <div class="prov"><code>${esc(r.evidence)}</code><button type="button" class="copybtn" data-copy="${esc(r.evidence)}">Copy</button></div>
          <p class="insp__small">The thread is drawn between the two pins. Open the thread index to read the rest, or click another thread on the board.</p>
        </section>
      </div>
    </div>`;
  }

  function threadIndexHTML() {
    const groups = ['documented', 'series', 'inferred'].map(type => {
      const list = D.relationships.filter(r => r.type === type);
      const items = list.map(r => {
        const a = objById.get(r.from), b = objById.get(r.to);
        return `<button type="button" class="thread-index-item" data-open-thread="${r.id}"><code>${r.id}</code><span>${esc(a.short || a.title)} to ${esc(b.short || b.title)}: ${esc(r.label)}</span><b>${esc(type)}</b></button>`;
      }).join('');
      return `<div class="thread-index-group"><h3><i class="tdot tdot--${type}" aria-hidden="true"></i>${esc(D.threads[type].label)} <span class="count">${list.length}</span></h3>${items}</div>`;
    }).join('');
    return `<div class="insp">
      <header class="insp__head"><div class="insp__top"><p class="insp__kicker">Thread index · ${D.relationships.length} connections</p><button type="button" class="iconbtn" data-insp-close aria-label="Close thread index">${ICON.close}</button></div><h2 id="insp-title">Why these records touch</h2></header>
      <div class="insp__body">
        <p class="insp__summary">Every thread is typed and sourced. Documented threads cite a named archive record. Same-series threads share a folder, work log or dated run. Unverified threads are analyst observations with no citation and are never shown as findings.</p>
        ${groups}
      </div>
    </div>`;
  }

  function syncScrim() { scrim.classList.toggle('is-on', state.panelOpen && isNarrow()); }

  function openInspector(html, opts = {}) {
    if (opts.trigger && !insp.contains(opts.trigger)) lastTrigger = opts.trigger;
    else {
      const ae = document.activeElement;
      if (ae && ae !== document.body && !insp.contains(ae)) lastTrigger = ae;
    }
    clearTimeout(closeTimer);
    insp.innerHTML = html;
    insp.hidden = false;
    insp.setAttribute('aria-hidden', 'false');
    state.panelOpen = true;
    void insp.offsetWidth;
    insp.classList.add('is-open');
    syncScrim();
    const body = $('.insp__body', insp); if (body) body.scrollTop = 0;
    if (opts.focus !== false) insp.focus({ preventScroll: true });
  }

  function closeInspector(opts = {}) {
    const wasOpen = state.panelOpen;
    state.panelOpen = false;
    insp.classList.remove('is-open');
    insp.setAttribute('aria-hidden', 'true');
    syncScrim();
    clearTimeout(closeTimer);
    const finish = () => { if (!state.panelOpen) insp.hidden = true; };
    if (reduced) finish(); else closeTimer = setTimeout(finish, 310);
    if (opts.clearState !== false) {
      state.focus = null; state.thread = null;
      updateWallSelection();
      clearCatFocus();
    }
    if (opts.fromUser) {
      if (state.view === 'wall') replaceHash('#wall');
      else if (state.view === 'catalogue') replaceHash(catHash());
      const t = lastTrigger; lastTrigger = null;
      if (t && document.contains(t) && t.offsetParent !== null && !t.closest('.inspector')) t.focus({ preventScroll: true });
      else if (state.view === 'wall') stage.focus({ preventScroll: true });
    }
    if (wasOpen) srSay('Inspector closed.');
  }

  /* ------------------------------------------------------------ selection and hash routing */
  function parseHash() {
    let raw = location.hash.replace(/^#\/?/, '');
    if (!raw) raw = 'wall';
    const qi = raw.indexOf('?');
    const pathPart = qi >= 0 ? raw.slice(0, qi) : raw;
    const qs = qi >= 0 ? raw.slice(qi + 1) : '';
    const segs = pathPart.split('/').filter(Boolean);
    const view = VIEWS.includes(segs[0]) ? segs[0] : 'wall';
    return { view, segs, params: new URLSearchParams(qs) };
  }
  function replaceHash(hash) {
    try { history.replaceState(null, '', location.pathname + location.search + hash); } catch (e) { /* file origins may refuse; hash still works through go() */ }
  }
  function go(hash) {
    if (location.hash === hash) applyRoute();
    else location.hash = hash;
  }

  function clearCatFocus() {
    $$('#cat-body tr').forEach(tr => tr.classList.remove('is-focus'));
  }
  function highlightCatRow(id) {
    $$('#cat-body tr').forEach(tr => tr.classList.toggle('is-focus', tr.dataset.id === id));
  }

  function selectObject(id, opts = {}) {
    const o = objById.get(id); if (!o) return;
    if (state.view === 'wall') {
      state.focus = id; state.thread = null;
      updateWallSelection();
      openInspector(objectPanelHTML(o), { trigger: opts.trigger, focus: true });
      centerOnObject(id, { instant: !!opts.instant });
      if (opts.updateHash === 'wall') replaceHash('#wall?focus=' + id);
      srSay(`${o.code} selected. ${o.title}. Inspector open.`);
    } else if (state.view === 'catalogue') {
      state.focus = id; state.thread = null;
      highlightCatRow(id);
      openInspector(objectPanelHTML(o), { trigger: opts.trigger, focus: true });
      if (opts.updateHash === 'cat') replaceHash(catHash());
      srSay(`${o.code} selected from catalogue. Inspector open.`);
    } else if (state.view === 'timeline') {
      state.focus = null; state.thread = null;
      openInspector(objectPanelHTML(o), { trigger: opts.trigger, focus: true });
      srSay(`${o.code} selected. Inspector open.`);
    } else {
      openInspector(objectPanelHTML(o), { trigger: opts.trigger, focus: true });
    }
  }

  function openThreadPanel(id, opts = {}) {
    const r = relById.get(id); if (!r) return;
    state.thread = id;
    if (state.view === 'wall') { state.focus = null; updateWallSelection(); }
    openInspector(threadPanelHTML(r), { trigger: opts.trigger, focus: true });
    if (opts.center && state.view === 'wall') {
      const a = pinPoint(objById.get(r.from)), b = pinPoint(objById.get(r.to));
      centerOnPoint((a.x + b.x) / 2, (a.y + b.y) / 2, { scale: Math.max(cam.ts, 0.78) });
    }
    if (opts.updateHash === 'wall') replaceHash('#wall?thread=' + id);
    srSay(`Thread ${r.id}: ${r.label}. ${r.why}`);
  }

  function openThreadIndex(trigger) {
    if (state.view !== 'wall') return;
    state.focus = null; state.thread = null;
    updateWallSelection();
    openInspector(threadIndexHTML(), { trigger, focus: true });
    replaceHash('#wall');
  }

  function handleOpenObject(id, trigger) {
    if (state.view === 'wall') selectObject(id, { updateHash: 'wall', trigger });
    else if (state.view === 'catalogue') selectObject(id, { updateHash: 'cat', trigger });
    else if (state.view === 'timeline') selectObject(id, { trigger });
    else go('#wall?focus=' + id);
  }

  function cycleObject(dir) {
    if (state.view !== 'wall') return;
    const ids = D.objects.map(o => o.id);
    const i = state.focus ? ids.indexOf(state.focus) : (dir > 0 ? -1 : 0);
    const id = ids[(i + dir + ids.length) % ids.length];
    selectObject(id, { updateHash: 'wall' });
  }

  function showView(view) {
    state.view = view;
    document.body.dataset.env = view;
    VIEWS.forEach(v => { const el = $('#view-' + v); if (el) el.hidden = v !== view; });
    $$('.envtabs a[data-tab]').forEach(a => { if (a.dataset.tab === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = 'PHONEDATA · ' + VIEW_TITLES[view];
  }

  function applyRoute() {
    const r = parseHash();
    if (state.panelOpen && !(r.view === 'catalogue' && r.params.get('focus'))) {
      closeInspector({ silent: true, clearState: true });
    }
    showView(r.view);
    if (r.view === 'wall') {
      const tf = r.params.get('thread'), f = r.params.get('focus');
      if (tf && relById.has(tf)) {
        fitCamera(true);
        state.focus = null; state.thread = tf;
        updateWallSelection();
        openThreadPanel(tf, {});
      } else if (f && objById.has(f)) {
        fitCamera(true);
        selectObject(f, { instant: true, updateHash: 'none' });
      } else {
        state.focus = null; state.thread = null;
        updateWallSelection();
        fitCamera(true);
        if (state.panelOpen) closeInspector({ silent: true, clearState: true });
      }
    } else if (r.view === 'examine') {
      const id = r.segs[1] && docById.has(r.segs[1]) ? r.segs[1] : state.examine;
      state.examine = id;
      if (!$('#doclist').children.length) renderDocList();
      renderExamineDoc(id);
      if (r.segs[1] !== id) replaceHash('#examine/' + id);
    } else if (r.view === 'timeline') {
      const c = r.params.get('cat');
      state.timelineCat = c && (c === 'all' || CAT_LABELS[c]) ? c : 'all';
      const sp = r.params.get('span');
      state.timelineSpan = sp && D.spans.some(s => s.id === sp) ? sp : null;
      renderTimeline();
    } else if (r.view === 'catalogue') {
      const p = r.params;
      const t = p.get('type'), st = p.get('state'), so = p.get('sort');
      state.cat.q = p.get('q') || '';
      state.cat.type = t && (t === 'all' || D.objects.some(o => o.kind === t)) ? t : 'all';
      state.cat.state = st && (st === 'all' || STATE_LABELS.includes(st)) ? st : 'all';
      state.cat.sort = ['date-desc', 'date-asc', 'title-asc', 'type-asc', 'state-asc'].includes(so) ? so : 'date-desc';
      state.focus = null;
      syncCatalogueInputs();
      renderCatalogue();
      const f = p.get('focus');
      if (f && objById.has(f) && $('#cat-body tr[data-id="' + f + '"]')) {
        selectObject(f, { updateHash: 'none' });
      }
    }
  }

  /* ------------------------------------------------------------ catalogue */
  function initCatalogueControls() {
    const types = [...new Set(D.objects.map(o => o.kind))].sort();
    const counts = Object.fromEntries(STATE_LABELS.map(s => [s, D.objects.filter(o => o.status === s).length]));
    $('#cat-type').innerHTML = '<option value="all">All types</option>' + types.map(t => `<option value="${t}">${t.charAt(0).toUpperCase() + t.slice(1)}</option>`).join('');
    $('#cat-state').innerHTML = '<option value="all">All states</option>' + STATE_LABELS.map(s => `<option value="${esc(s)}">${esc(s)} (${counts[s]})</option>`).join('');
  }
  function syncCatalogueInputs() {
    $('#cat-q').value = state.cat.q;
    $('#cat-type').value = state.cat.type;
    $('#cat-state').value = state.cat.state;
    $('#cat-sort').value = state.cat.sort;
  }
  function filteredObjects() {
    const { q, type, state: st, sort } = state.cat;
    const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
    const rows = D.objects.filter(o => {
      if (type !== 'all' && o.kind !== type) return false;
      if (st !== 'all' && o.status !== st) return false;
      if (!toks.length) return true;
      const hay = [o.code, o.id, o.title, o.short, o.summary, o.status, o.kind, (o.tags || []).join(' '), o.source.path, o.facts.map(f => f.join(' ')).join(' ')].join(' ').toLowerCase();
      return toks.every(t => hay.includes(t));
    });
    const dateKey = o => o.date || '9999-99-99';
    rows.sort((a, b) => {
      switch (sort) {
        case 'date-asc': return dateKey(a).localeCompare(dateKey(b)) || a.code.localeCompare(b.code);
        case 'title-asc': return a.title.localeCompare(b.title);
        case 'type-asc': return a.kind.localeCompare(b.kind) || dateKey(b).localeCompare(dateKey(a));
        case 'state-asc': return a.status.localeCompare(b.status) || a.title.localeCompare(b.title);
        default: return dateKey(b).localeCompare(dateKey(a)) || a.code.localeCompare(b.code);
      }
    });
    return rows;
  }
  function renderCatalogue() {
    const rows = filteredObjects();
    $('#cat-body').innerHTML = rows.map(o => `<tr data-id="${o.id}" class="${state.focus === o.id && state.view === 'catalogue' ? 'is-focus' : ''}">
      <td><span class="cat-id">${o.code}</span><button type="button" class="cat-title">${esc(o.title)}</button><span class="cat-sub">${esc(o.short)}</span></td>
      <td><span class="cat-type">${esc(KIND_LABEL[o.kind] || o.kind)}</span></td>
      <td><span class="cat-date">${o.date ? esc(fmtDate(o.date)) : 'No reliable date'}</span></td>
      <td><span class="statepill statepill--${slug(o.status)}">${esc(o.status)}</span></td>
      <td><span class="cat-path">${esc(o.source.path)}</span></td>
      <td><a class="cat-open" href="${o.source.href}" target="_blank" rel="noopener" aria-label="Open source for ${esc(o.title)}">Open ${ICON.ext}</a></td>
    </tr>`).join('');
    const wrap = $('#cat-table').closest('.tablewrap');
    wrap.hidden = rows.length === 0;
    $('#cat-empty').hidden = rows.length > 0;
    $('#cat-count').textContent = `${rows.length} of ${D.objects.length} record${rows.length === 1 ? '' : 's'}`;
  }
  function catHash() {
    const p = new URLSearchParams();
    if (state.cat.q.trim()) p.set('q', state.cat.q.trim());
    if (state.cat.type !== 'all') p.set('type', state.cat.type);
    if (state.cat.state !== 'all') p.set('state', state.cat.state);
    if (state.cat.sort !== 'date-desc') p.set('sort', state.cat.sort);
    if (state.view === 'catalogue' && state.focus && objById.has(state.focus)) p.set('focus', state.focus);
    const qs = p.toString();
    return '#catalogue' + (qs ? '?' + qs : '');
  }
  function updateCatalogue() {
    if (state.panelOpen) closeInspector({ silent: true, clearState: true });
    else { state.focus = null; clearCatFocus(); }
    renderCatalogue();
    replaceHash(catHash());
  }

  /* ------------------------------------------------------------ timeline */
  function timelineHash() {
    const p = new URLSearchParams();
    if (state.timelineCat !== 'all') p.set('cat', state.timelineCat);
    if (state.timelineSpan) p.set('span', state.timelineSpan);
    const qs = p.toString();
    return '#timeline' + (qs ? '?' + qs : '');
  }
  function filteredTimeline() {
    const span = state.timelineSpan ? D.spans.find(s => s.id === state.timelineSpan) : null;
    return D.timeline.filter(e => {
      if (state.timelineCat !== 'all' && e.cat !== state.timelineCat) return false;
      if (span && (e.date < span.s || e.date > span.e)) return false;
      return true;
    });
  }
  function timelineEntryHTML(e, undated) {
    const o = e.obj && objById.get(e.obj);
    const src = `<span class="tl-src">${esc(e.source)}</span>`;
    const open = o ? `<button type="button" class="tl-open" data-open-object="${o.id}">Open ${o.code}</button>` : '';
    if (undated) {
      return `<li class="tl-entry tl-entry--undated"><div class="tl-date"><b>No date</b></div><article class="tl-card"><h3>${esc(e.title)}</h3><p>${esc(e.detail)}</p><div class="tl-card__meta"><span class="tl-cat">${esc(CAT_LABELS[e.cat] || e.cat)}</span>${src}${open}</div></article></li>`;
    }
    const dp = dayParts(e.date);
    const ap = e.approx && !/\(approx\)/i.test(e.title) ? ' <span class="approx-badge">approx</span>' : '';
    return `<li class="tl-entry"><div class="tl-date"><b>${dp.day}</b>${dp.mon} ${dp.year}</div><article class="tl-card"><h3>${esc(e.title)}${ap}</h3><p>${esc(e.detail)}</p><div class="tl-card__meta"><span class="tl-cat">${esc(CAT_LABELS[e.cat] || e.cat)}</span>${src}${open}</div></article></li>`;
  }
  function renderTimeline() {
    const wrap = $('#timeline-content'); if (!wrap) return;
    const entries = filteredTimeline();
    const cats = Object.keys(CAT_LABELS).filter(c => D.timeline.some(e => e.cat === c));
    const counts = Object.fromEntries(cats.map(c => [c, D.timeline.filter(e => e.cat === c).length]));
    const allStart = D.spans.reduce((m, s) => s.s < m ? s.s : m, D.spans[0].s);
    const allEnd = D.spans.reduce((m, s) => s.e > m ? s.e : m, D.spans[0].e);
    const total = Math.max(1, dayDiff(allEnd, allStart));
    const pct = d => Math.max(0, Math.min(100, dayDiff(d, allStart) / total * 100));
    const spanRows = D.spans.map(s => {
      const left = pct(s.s), right = pct(s.e), width = Math.max(1.4, right - left);
      const gap = s.gap ? `<span class="spanrow__gap" style="left:${pct(s.gap[0])}%;width:${Math.max(1, pct(s.gap[1]) - pct(s.gap[0]))}%"></span>` : '';
      const label = s.id === 'nih' && s.gap ? ' · gap shown' : '';
      const ap = s.approx && !/\(approx\)/i.test(s.label) ? ' <span class="approx-badge">approx</span>' : '';
      return `<button type="button" class="spanrow" data-tl-span="${s.id}" aria-pressed="${state.timelineSpan === s.id}"><span class="spanrow__label">${esc(s.label)}${ap}</span><span class="spanrow__track"><span class="spanrow__bar${s.approx ? ' is-approx' : ''}" style="left:${left}%;width:${width}%"></span>${gap}</span><span class="spanrow__meta">${esc(fmtDate(s.s))} to ${esc(fmtDate(s.e))}${label}</span></button>`;
    }).join('');
    const chips = `<button type="button" class="chip" data-tl-cat="all" aria-pressed="${state.timelineCat === 'all'}">All <b>${D.timeline.length}</b></button>` + cats.map(c => `<button type="button" class="chip" data-tl-cat="${c}" aria-pressed="${state.timelineCat === c}">${esc(CAT_LABELS[c])} <b>${counts[c]}</b></button>`).join('');
    const span = state.timelineSpan ? D.spans.find(s => s.id === state.timelineSpan) : null;
    const status = span ? `Showing <strong>${entries.length}</strong> record${entries.length === 1 ? '' : 's'} inside ${esc(span.label)} (${esc(fmtDate(span.s))} to ${esc(fmtDate(span.e))})${state.timelineCat !== 'all' ? ' · ' + esc(CAT_LABELS[state.timelineCat]) : ''}` : `Showing <strong>${entries.length}</strong> of ${D.timeline.length} dated records${state.timelineCat !== 'all' ? ' · ' + esc(CAT_LABELS[state.timelineCat]) : ''}`;
    const showUndated = !span;
    const undated = showUndated ? D.undated.filter(e => state.timelineCat === 'all' || e.cat === state.timelineCat) : [];
    let entriesHTML = '', curMonth = '';
    entries.forEach(e => {
      const m = fmtMonth(e.date);
      if (m !== curMonth) { curMonth = m; entriesHTML += `<li class="tl-month" role="presentation">${esc(m)}</li>`; }
      entriesHTML += timelineEntryHTML(e, false);
    });
    const undatedHTML = showUndated
      ? `<section class="undated" aria-label="Undated records"><div class="undated__head"><h2>Undated</h2><p>No reliable date in the archive. These records are not placed on the dated timeline.</p></div>${undated.length ? `<ol class="ledger">${undated.map(e => timelineEntryHTML(e, true)).join('')}</ol>` : '<p class="undated__note">No undated records in this category.</p>'}</section>`
      : `<p class="undated__note">Undated records are not forced into a dated span. Clear the span above to see the undated tray.</p>`;
    wrap.innerHTML = `
      <aside class="chron-side">
        <section class="spansec" aria-label="Named spans in the Life Timeline index">
          <div class="spans__head"><h2>Named spans</h2><p>Nine stretches from the Life Timeline index. Pick one to filter the entries. The Niharika bar shows the real 3 Sep to 11 Oct export gap.</p></div>
          <div class="spanrows">${spanRows}</div>
        </section>
      </aside>
      <div class="chron-main">
        <div class="catfilter" role="group" aria-label="Filter timeline by category">${chips}</div>
        <div class="tlbar"><p class="tlbar__status" aria-live="polite">${status}${span ? ` · <button type="button" class="tl-link" data-tl-span="${span.id}">Clear span</button>` : ''}</p></div>
        ${entries.length ? `<ol class="ledger" aria-label="Dated records">${entriesHTML}</ol>` : `<div class="empty"><h2>No dated record in this window</h2><p>Try another span or category.</p><button type="button" class="btn" data-tl-reset>Reset timeline filters</button></div>`}
        ${undatedHTML}
      </div>`;
    const meta = $('#timeline-meta');
    if (meta) meta.innerHTML = `${D.timeline.length} dated records<br>${D.undated.length} undated held apart`;
  }

  /* ------------------------------------------------------------ markdown and annotations */
  function mdToHTML(md) {
    const lines = String(md).replace(/\r/g, '').split('\n');
    const inline = s => esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    let html = '', i = 0;
    const isBlockStart = l => /^(#{1,4}\s|\||>\s|[-*]\s|\d+\.\s|---+\s*$)/.test(l);
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }
      if (i === 0 && line.trim() === '---') {
        let j = 1; while (j < lines.length && lines[j].trim() !== '---') j++;
        html += `<pre class="frontmatter">${esc(lines.slice(1, j).join('\n'))}</pre>`; i = j + 1; continue;
      }
      if (/^#{1,4}\s/.test(line)) {
        const m = line.match(/^(#{1,4})\s+(.*)$/); const lvl = Math.min(3, m[1].length);
        html += `<h${lvl}>${inline(m[2])}</h${lvl}>`; i++; continue;
      }
      if (/^---+\s*$/.test(line)) { html += '<hr>'; i++; continue; }
      if (line.startsWith('|')) {
        const rows = []; while (i < lines.length && lines[i].startsWith('|')) { rows.push(lines[i]); i++; }
        const sep = rows.length > 1 && /^\|[\s:|-]+\|?$/.test(rows[1]);
        const cells = r => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => inline(c.trim()));
        const head = cells(rows[0]), body = rows.slice(sep ? 2 : 1);
        html += `<div class="mdtable"><table><thead><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${cells(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        continue;
      }
      if (/^[-*]\s+/.test(line)) {
        html += '<ul>'; while (i < lines.length && /^[-*]\s+/.test(lines[i])) { html += `<li>${inline(lines[i].replace(/^[-*]\s+/, ''))}</li>`; i++; } html += '</ul>'; continue;
      }
      if (/^\d+\.\s+/.test(line)) {
        html += '<ol>'; while (i < lines.length && /^\d+\.\s+/.test(lines[i])) { html += `<li>${inline(lines[i].replace(/^\d+\.\s+/, ''))}</li>`; i++; } html += '</ol>'; continue;
      }
      if (/^>\s?/.test(line)) { html += `<blockquote>${inline(line.replace(/^>\s?/, ''))}</blockquote>`; i++; continue; }
      const para = [];
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) { para.push(lines[i].trim()); i++; }
      if (para.length) html += `<p>${para.map(inline).join(' ')}</p>`;
      else { html += `<p>${inline(line.trim())}</p>`; i++; }
    }
    return html;
  }

  function markAnnotations(source, annotations) {
    const notes = []; let out = source;
    (annotations || []).forEach(a => {
      const needle = esc(a.match);
      if (!needle || out.indexOf(needle) < 0) return;
      const idx = out.indexOf(needle);
      const n = notes.length + 1;
      notes.push({ n, match: a.match, note: a.note });
      out = out.slice(0, idx) + `<mark class="ann" tabindex="0" title="${esc(a.note)}">${needle}<sup>${n}</sup></mark>` + out.slice(idx + needle.length);
    });
    return { html: out, notes };
  }

  /* ------------------------------------------------------------ examine */
  function renderExamHead() {
    const head = $('#exam-top');
    if (!head || head.dataset.ready) return;
    head.dataset.ready = '1';
    head.innerHTML = `<div><h1>Document examination</h1><p>Each record sits beside its source. The original file stays on the left; derived text or rendering sits on the right, labelled as derived.</p></div><p class="viewhead__meta">4 records on the table<br>Original stays separate from reading</p>`;
  }
  function renderDocList() {
    $('#doclist').innerHTML = D.documents.map(d => `<button type="button" class="docbtn" data-doc="${d.id}" aria-current="${d.id === state.examine}"><span class="docbtn__type">${esc(d.typeLabel)}</span><strong>${esc(d.title)}</strong><span class="statepill statepill--${slug(d.status)}">${esc(d.status)}</span></button>`).join('');
  }

  function renderExamineDoc(id) {
    renderExamHead();
    const d = docById.get(id) || D.documents[0];
    state.examine = d.id;
    $$('.docbtn').forEach(b => b.setAttribute('aria-current', b.dataset.doc === d.id ? 'true' : 'false'));
    const o = objById.get(d.objectId);
    let orig = '';
    if (d.kind === 'audio') {
      orig = `<div class="audio-wrap">
        <div class="audio-card"><span class="audio-card__tag">Original audio · opus</span><strong>${esc(d.original.label)}</strong><p>${esc(d.original.meta.map(m => m[0] + ': ' + m[1]).join(' · '))}</p></div>
        ${PUBLIC_MIRROR ? `<p class="insp__note"><b>Public copy</b> The opus recording stays in the local archive at 06-MEDIA\\voice-memos\\Download and is not served from this copy.</p>` : `<audio controls preload="metadata" src="${d.original.src}">Audio controls are not available here. <a href="${d.original.src}">Open the original opus file</a>.</audio>`}
        <dl class="facts">${d.original.meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      </div>`;
    } else if (d.kind === 'ocr') {
      orig = `<figure class="ocr-figure">
        <img class="ocr-img" src="${d.original.src}" alt="Instagram screenshot captured 20 Jul 2026 showing a Delhi Police statement and protest imagery" loading="eager" decoding="async">
        <figcaption>${esc(d.original.label)} · ${fmtNum(d.original.bytes)} bytes</figcaption>
        <dl class="facts original-meta">${d.original.meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      </figure>`;
    } else {
      orig = `<pre class="rawmd" tabindex="0" aria-label="Raw Markdown source">${esc(d.original.text)}</pre>`;
    }
    let trans = '', notes = [];
    if (d.transcription.kind === 'text') {
      const r = markAnnotations(esc(d.transcription.text), d.annotations); notes = r.notes;
      trans = `<div class="transcript">${r.html}</div>`;
    } else {
      const r = markAnnotations(mdToHTML(d.transcription.text), d.annotations); notes = r.notes;
      trans = `<div class="markdown-body">${r.html}</div>`;
    }
    const statusPill = `<span class="statepill statepill--${slug(d.status)}">${esc(d.status)}</span>`;
    $('#exam-dochead').innerHTML = `
      <div><h2>${esc(d.title)}</h2><div class="exam-top__meta">${statusPill}<span class="exam-top__kind">${esc(d.typeLabel)} · ${esc(o.code)}</span></div></div>
      <div class="exam-top__actions"><a class="btn btn--primary" href="${o.source.href}" target="_blank" rel="noopener">Open source file ${ICON.ext}</a><button type="button" class="btn" data-goto-wall="${o.id}">Show on wall</button></div>`;
    $('#exam-panes').innerHTML = `
      <section class="pane" aria-label="Original source">
        <div class="pane__head"><span class="pane__label">Original</span><span class="pane__sub">${esc(d.original.label)}${d.original.href ? ` · <a href="${d.original.href}" target="_blank" rel="noopener">open original ${ICON.ext}</a>` : ''}</span></div>
        <div class="pane__body">${orig}</div>
        <div class="pane__foot">${esc(d.original.path || d.provenance)}</div>
      </section>
      <section class="pane" aria-label="Transcription or derived reading">
        <div class="pane__head"><span class="pane__label">Transcription</span><span class="pane__sub">${esc(d.transcription.label)}</span></div>
        <div class="pane__body">${trans}</div>
        <div class="pane__foot">${esc(d.transcription.footer)}</div>
      </section>`;
    const vocab = STATE_LABELS.map(s => `<span class="vocab vocab--${slug(s)}${s === d.status ? ' is-active' : ''}">${esc(s)}</span>`).join('');
    const annHtml = notes.length ? `<ol class="annnotes">${notes.map(n => `<li><code>${esc(n.match)}</code><p>${esc(n.note)}</p></li>`).join('')}</ol>` : '<p>No margin annotation matched this text.</p>';
    const relatedDocs = (d.relatedDocs || []).filter(x => x !== d.id).map(rid => docById.get(rid)).filter(Boolean);
    const relatedObjs = (d.related || []).map(rid => objById.get(rid)).filter(x => x && x.id !== o.id);
    $('#exam-aside').innerHTML = `
      <section class="sidecard"><h3>Status note</h3>${statusPill}<p style="margin-top:8px">${esc(d.statusNote)}</p></section>
      <section class="sidecard"><h3>Verification checks</h3><ul class="verif">${d.verification.map(([k, v]) => `<li><span>${esc(k)}</span><strong>${esc(v)}</strong></li>`).join('')}</ul></section>
      <section class="sidecard"><h3>Margin annotations <span>${notes.length}</span></h3>${annHtml}</section>
      <section class="sidecard"><h3>Transcription vocabulary</h3><div class="statevocab">${vocab}</div><p>Only these five states appear on the board. Active here: ${esc(d.status)}. Reviewed exists in the vocabulary, but no featured record has a recorded human review, so it is not claimed.</p></section>
      <section class="sidecard"><h3>Related records</h3><div class="chipbtns">${relatedObjs.map(x => `<button type="button" class="chipbtn" data-open-object="${x.id}">${x.code} · ${esc(x.short)}</button>`).join('')}</div>${relatedDocs.length ? `<h3 style="margin-top:14px">Related documents</h3><div class="chipbtns">${relatedDocs.map(x => `<button type="button" class="chipbtn" data-open-doc="${x.id}">${esc(x.title)}</button>`).join('')}</div>` : ''}</section>`;
  }

  /* ------------------------------------------------------------ search and dialogs */
  function runSearch(q) {
    const wrap = $('#search-results');
    const query = q.trim().toLowerCase();
    if (!query) {
      state.searchMatches = [];
      wrap.innerHTML = '<li class="searchempty">Type a title, path, tag or evidence code. Examples: protest, E-03, Kasar, gap, voice.</li>';
      return;
    }
    const toks = query.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const o of D.objects) {
      const title = [o.title, o.code, o.id, o.short].join(' ').toLowerCase();
      const path = o.source.path.toLowerCase();
      const rest = [o.summary, o.status, (o.tags || []).join(' '), o.facts.map(f => f.join(' ')).join(' ')].join(' ').toLowerCase();
      if (!toks.every(t => title.includes(t) || path.includes(t) || rest.includes(t))) continue;
      let score = 0;
      for (const t of toks) { if (title.includes(t)) score += 3; if (path.includes(t)) score += 2; if (rest.includes(t)) score += 1; }
      scored.push({ o, score });
    }
    scored.sort((a, b) => b.score - a.score || a.o.title.localeCompare(b.o.title));
    state.searchMatches = scored.map(x => x.o);
    if (!state.searchMatches.length) {
      wrap.innerHTML = '<li class="searchempty">No record matches. Check spelling, or open the Catalogue for type and state filters.</li>';
      return;
    }
    wrap.innerHTML = state.searchMatches.slice(0, 9).map(o => `<li><button type="button" class="searchitem" data-search-id="${o.id}"><span class="searchitem__main"><strong>${esc(o.title)}</strong><span>${o.code} · ${esc(o.source.path)}</span></span><span class="searchitem__side"><span class="statepill statepill--${slug(o.status)}">${esc(o.status)}</span><span>${o.date ? esc(fmtDate(o.date)) : 'Undated'}</span></span></button></li>`).join('');
  }
  function openSearch() {
    if (searchDialog.open) return;
    if (keysDialog.open) keysDialog.close();
    searchDialog.showModal();
    const inp = $('#search-input'); inp.value = ''; runSearch('');
    requestAnimationFrame(() => inp.focus());
  }
  function closeSearch() { if (searchDialog.open) searchDialog.close(); }

  function showToast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-on'), 1800);
  }
  async function copyText(text, btn) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = false; }
    if (!ok) {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      ta.remove();
    }
    showToast(ok ? 'Copied to clipboard.' : 'Copy failed. Select the text and copy it manually.');
    if (ok && btn) { const old = btn.textContent; btn.textContent = 'Copied'; clearTimeout(btn._t); btn._t = setTimeout(() => { btn.textContent = old; }, 1400); }
  }

  /* ------------------------------------------------------------ wall events */
  objectsEl.addEventListener('click', e => {
    const ev = e.target.closest('.ev'); if (!ev) return;
    selectObject(ev.dataset.id, { updateHash: 'wall' });
  });
  svgThreads.addEventListener('click', e => {
    const g = e.target.closest('.tgrp'); if (!g) return;
    openThreadPanel(g.dataset.rel, { updateHash: 'wall' });
  });
  $$('[data-thread-filter]').forEach(btn => {
    const type = btn.dataset.threadFilter;
    btn.setAttribute('aria-pressed', String(state.threadFilters[type]));
    btn.addEventListener('click', () => {
      state.threadFilters[type] = !state.threadFilters[type];
      btn.setAttribute('aria-pressed', String(state.threadFilters[type]));
      applyThreadState();
    });
  });
  $('#zoom-in').addEventListener('click', () => zoomCenter(1.22));
  $('#zoom-out').addEventListener('click', () => zoomCenter(1 / 1.22));
  $('#wall-fit').addEventListener('click', () => { if (state.panelOpen) closeInspector({ fromUser: true, clearState: true }); fitCamera(false); });
  $('#thread-index').addEventListener('click', e => openThreadIndex(e.currentTarget));

  stage.addEventListener('wheel', e => {
    if (e.ctrlKey) return;
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    const dy = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY;
    zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-dy * 0.0013));
  }, { passive: false });

  let drag = null;
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('.ev, .tgrp, .minimap')) return;
    if (camRaf) { cancelAnimationFrame(camRaf); camRaf = 0; }
    cam.x = cam.tx; cam.y = cam.ty; cam.s = cam.ts;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, tx: cam.tx, ty: cam.ty, moved: false };
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (!drag.moved) return;
    cam.tx = drag.tx + dx; cam.ty = drag.ty + dy; clampT();
    cam.x = cam.tx; cam.y = cam.ty; applyCam();
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const moved = drag.moved; drag = null;
    stage.classList.remove('is-dragging');
    try { stage.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (!moved && e.type === 'pointerup' && (state.focus || state.thread || state.panelOpen)) {
      if (state.panelOpen) closeInspector({ fromUser: true, clearState: true });
    }
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  stage.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const step = 90;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (e.key === 'ArrowLeft') cam.tx += step;
      if (e.key === 'ArrowRight') cam.tx -= step;
      if (e.key === 'ArrowUp') cam.ty += step;
      if (e.key === 'ArrowDown') cam.ty -= step;
      clampT(); kickCam();
    } else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomCenter(1.22); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomCenter(1 / 1.22); }
    else if (e.key === '0') { e.preventDefault(); fitCamera(false); }
  });

  const mini = $('#minimap');
  mini.addEventListener('pointerdown', e => {
    miniDrag = true; try { mini.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    miniJump(e); e.stopPropagation();
  });
  mini.addEventListener('pointermove', e => { if (miniDrag) miniJump(e); });
  const endMini = e => { miniDrag = false; try { mini.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ } };
  mini.addEventListener('pointerup', endMini);
  mini.addEventListener('pointercancel', endMini);

  /* ------------------------------------------------------------ delegated controls */
  document.addEventListener('click', e => {
    const closeBtn = e.target.closest('[data-insp-close]');
    if (closeBtn) { closeInspector({ fromUser: true, clearState: true }); return; }
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) { copyText(copyBtn.dataset.copy, copyBtn); return; }
    const openThread = e.target.closest('[data-open-thread]');
    if (openThread) { openThreadPanel(openThread.dataset.openThread, { updateHash: state.view === 'wall' ? 'wall' : undefined, center: state.view === 'wall', trigger: openThread }); return; }
    const goExam = e.target.closest('[data-go-examine]');
    if (goExam) { go('#examine/' + goExam.dataset.goExamine); return; }
    const goWall = e.target.closest('[data-goto-wall]');
    if (goWall) { go('#wall?focus=' + goWall.dataset.gotoWall); return; }
    const openDoc = e.target.closest('[data-open-doc]');
    if (openDoc) { go('#examine/' + openDoc.dataset.openDoc); return; }
    const openObj = e.target.closest('[data-open-object]');
    if (openObj) { e.preventDefault(); handleOpenObject(openObj.dataset.openObject, openObj); return; }
    const closeDlg = e.target.closest('[data-close-dialog]');
    if (closeDlg) { const dlg = closeDlg.closest('dialog'); if (dlg) dlg.close(); return; }
  });

  scrim.addEventListener('click', () => { if (state.panelOpen) closeInspector({ fromUser: true, clearState: true }); });

  // On the public GitHub Pages copy, every source button opens a clear notice page rather than a 404.
  if (PUBLIC_MIRROR) {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]'); if (!a) return;
      const href = a.getAttribute('href');
      if (a.target === '_blank' && !/^(https?:|source\.html)/.test(href)) {
        e.preventDefault();
        window.open('source.html?p=' + encodeURIComponent(href), '_blank', 'noopener');
      }
    }, true);
  }

  // examine doc list
  $('#doclist').addEventListener('click', e => {
    const b = e.target.closest('[data-doc]'); if (!b) return;
    go('#examine/' + b.dataset.doc);
  });

  // timeline delegated controls
  $('#timeline-content').addEventListener('click', e => {
    const catBtn = e.target.closest('[data-tl-cat]');
    if (catBtn) { state.timelineCat = catBtn.dataset.tlCat; renderTimeline(); replaceHash(timelineHash()); focusTimelineControl('[data-tl-cat="' + state.timelineCat + '"]'); return; }
    const spBtn = e.target.closest('[data-tl-span]');
    if (spBtn) { const id = spBtn.dataset.tlSpan; state.timelineSpan = state.timelineSpan === id ? null : id; renderTimeline(); replaceHash(timelineHash()); focusTimelineControl(state.timelineSpan ? '[data-tl-span="' + id + '"]' : '[data-tl-cat="' + state.timelineCat + '"]'); return; }
    const reset = e.target.closest('[data-tl-reset]');
    if (reset) { state.timelineCat = 'all'; state.timelineSpan = null; renderTimeline(); replaceHash('#timeline'); focusTimelineControl('[data-tl-cat="all"]'); }
  });
  function focusTimelineControl(sel) { const el = $(sel, $('#timeline-content')); if (el) el.focus({ preventScroll: true }); }

  // catalogue controls
  initCatalogueControls();
  $('#cat-q').addEventListener('input', e => { state.cat.q = e.target.value; updateCatalogue(); });
  $('#cat-type').addEventListener('change', e => { state.cat.type = e.target.value; updateCatalogue(); });
  $('#cat-state').addEventListener('change', e => { state.cat.state = e.target.value; updateCatalogue(); });
  $('#cat-sort').addEventListener('change', e => { state.cat.sort = e.target.value; updateCatalogue(); });
  $('#cat-body').addEventListener('click', e => {
    const tr = e.target.closest('tr[data-id]'); if (!tr) return;
    if (e.target.closest('a')) return;
    selectObject(tr.dataset.id, { updateHash: 'cat', trigger: tr.querySelector('.cat-title') });
  });
  $('#cat-clear').addEventListener('click', () => {
    state.cat = { q: '', type: 'all', state: 'all', sort: 'date-desc' };
    if (state.panelOpen) closeInspector({ silent: true, clearState: true });
    state.focus = null;
    syncCatalogueInputs(); renderCatalogue(); replaceHash('#catalogue');
    $('#cat-q').focus();
  });

  // dialogs
  $('#search-open').addEventListener('click', openSearch);
  $('#keys-open').addEventListener('click', () => { if (keysDialog.open) return; keysDialog.showModal(); });
  $('#search-input').addEventListener('input', e => runSearch(e.target.value));
  $('#search-results').addEventListener('click', e => {
    const b = e.target.closest('[data-search-id]'); if (!b) return;
    const id = b.dataset.searchId; closeSearch(); go('#wall?focus=' + id);
  });
  [searchDialog, keysDialog].forEach(dlg => {
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSearch(); dlg.close(); }
    });
  });
  searchDialog.addEventListener('keydown', e => {
    const items = $$('.searchitem', searchDialog);
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!items.length) return; const i = items.indexOf(document.activeElement); (items[i + 1] || items[0]).focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; if (document.activeElement === items[0] || !items.includes(document.activeElement)) $('#search-input').focus(); else items[items.indexOf(document.activeElement) - 1].focus(); }
    else if (e.key === 'Enter') { if (document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('searchitem')) return; e.preventDefault(); if (items[0]) items[0].click(); }
  });

  /* ------------------------------------------------------------ global keys, resize, routing */
  document.addEventListener('keydown', e => {
    const ae = document.activeElement;
    const typing = ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
    if (searchDialog.open || keysDialog.open) return;
    if (e.key === 'Escape') {
      if (state.panelOpen) { e.preventDefault(); closeInspector({ fromUser: true, clearState: true }); }
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (ae && ae.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    const k = e.key;
    if (k === '/') { e.preventDefault(); openSearch(); return; }
    if (k === 'w' || k === 'W' || k === '1') { go('#wall'); return; }
    if (k === 'e' || k === 'E' || k === '2') { go('#examine/' + state.examine); return; }
    if (k === 't' || k === 'T' || k === '3') { go('#timeline'); return; }
    if (k === 'c' || k === 'C' || k === '4') { go('#catalogue'); return; }
    if ((k === '[' || k === ']') && state.view === 'wall') { e.preventDefault(); cycleObject(k === ']' ? 1 : -1); }
  });

  let resizeRaf = 0, lastSize = { w: 0, h: 0 };
  function handleStageResize() {
    if (state.view !== 'wall') return;
    const { w, h } = stageSize(); if (!w || !h) return;
    if (w === lastSize.w && h === lastSize.h) return;
    lastSize = { w, h };
    if (state.focus) centerOnObject(state.focus, { instant: true, scale: cam.ts });
    else if (state.thread) fitCamera(true);
    else fitCamera(true);
  }
  if (window.ResizeObserver) {
    new ResizeObserver(() => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; handleStageResize(); syncScrim(); });
    }).observe(stage);
  } else {
    window.addEventListener('resize', () => requestAnimationFrame(() => { handleStageResize(); syncScrim(); }));
  }

  window.addEventListener('hashchange', applyRoute);
  reduceQuery.addEventListener?.('change', ev => { reduced = ev.matches; if (reduced) snapCam(); });

  /* ------------------------------------------------------------ boot */
  function boot() {
    if (PUBLIC_MIRROR) {
      const bar = $('#topbar');
      if (bar) bar.insertAdjacentHTML('afterend', '<p class="mirror-note" role="note">Exhibition copy. The raw archive files stay local, so source buttons open a short notice instead of the file.</p>');
    }
    $$('[data-thread-count]').forEach(el => { el.textContent = D.relationships.filter(r => r.type === el.dataset.threadCount).length; });
    renderWallObjects();
    renderThreads();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
      renderThreads();
      if (state.view === 'wall' && !state.focus && !state.thread) fitCamera(true);
    });
    window.addEventListener('load', () => renderThreads());
    syncCatalogueInputs();
    renderCatalogue();
    if (!location.hash) replaceHash('#wall');
    applyRoute();
    drawMinimap();
  }
  boot();
})();
