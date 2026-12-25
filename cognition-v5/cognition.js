/* COGNITION v5 · orbital survey chart controller
   Data: window.PHONEDATA.cognition from ../assets/data.js. No external dependencies. */
(() => {
  'use strict';
  const D = window.PHONEDATA;
  if (!D || !D.cognition) {
    document.body.innerHTML = '<p style="padding:2rem;font-family:monospace">COGNITION data failed to load. Check assets/data.js.</p>';
    return;
  }
  const C = D.cognition;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const NODES = C.nodes, EDGES = C.edges, RINGS = C.rings;
  const nodeById = new Map(NODES.map(n => [n.id, n]));
  const edgeById = new Map(EDGES.map(e => [e.id, e]));
  const RING_FACTOR = { people: 0.50, practice: 0.67, builds: 0.84, record: 1.0 };
  const RING_SPEED = { people: 0.030, practice: -0.022, builds: 0.016, record: -0.011 };
  const ROT_START = { people: 0.60, practice: -0.30, builds: 1.10, record: 2.40 };
  const RY = 0.43;
  const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let reduced = !!reduceQuery.matches;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtNum = n => Number(n).toLocaleString('en-US');
  const isNarrow = () => window.matchMedia('(max-width: 1024px)').matches;
  const srSay = msg => { const el = $('#v5-sr'); if (el) el.textContent = msg; };

  const main = $('#v5-stage');
  const plane = $('#v5-plane');
  const orbitsSvg = $('#v5-orbits');
  const linksSvg = $('#v5-links');
  const nodesEl = $('#v5-nodes');
  const rightCard = $('#v5-right');
  const leftCard = $('.hud-card--left');
  const teleView = $('#v5-telemetry-view');
  const detailEl = $('#v5-detail');
  const infoToggle = $('#v5-info-toggle');
  const infoClose = $('#v5-info-close');
  const orbitToggle = $('#v5-orbit-toggle');
  const filterClear = $('#v5-filter-clear');
  const ticker = $('#v5-ticker');
  const zoomPct = $('#v5-zoom-pct');

  const ringNodes = {};
  RINGS.forEach(r => { ringNodes[r.id] = NODES.filter(n => n.ring === r.id); });
  const flatOrder = RINGS.flatMap(r => ringNodes[r.id].map(n => n.id));
  const nodeEls = new Map();
  const edgeEls = new Map();

  const state = { selNode: null, selEdge: null, ring: null, infoOpen: false, hoverNode: null, playing: !reduced };
  const view = {
    W: 0, H: 0, cx: 0, cy: 0, tcx: 0, tcy: 0, zoom: 1, tzoom: 1,
    Rmax: 280, init: false, dragging: false, rot: Object.assign({}, ROT_START), vrot: 0, pos: {}
  };

  /* ------------------------------------------------------------ build DOM */
  function buildLegend() {
    $('#ring-legend').innerHTML = RINGS.map(r => `<button type="button" class="ringbtn" data-ring="${r.id}" aria-pressed="true" aria-label="${esc(r.label)} orbit, ${ringNodes[r.id].length} records. Filter this orbit."><span class="ringbtn__sw" aria-hidden="true"></span><span class="ringbtn__txt"><b>${esc(r.label)}</b><span>${esc(r.note)}</span></span><span class="ringbtn__count">${ringNodes[r.id].length}</span></button>`).join('');
  }
  function syncLegend() {
    $$('.ringbtn').forEach(b => b.setAttribute('aria-pressed', String(state.ring === b.dataset.ring)));
    filterClear.hidden = !state.ring;
    $$('.v5-orbits .orbit').forEach(el => {
      const active = state.ring === el.dataset.ring || (state.selNode && nodeById.get(state.selNode).ring === el.dataset.ring);
      el.classList.toggle('is-active', !!active);
      el.classList.toggle('is-dim', !!state.ring && state.ring !== el.dataset.ring);
    });
  }
  function buildNodes() {
    nodesEl.innerHTML = RINGS.flatMap(r => ringNodes[r.id]).map(n => {
      const ringLabel = RINGS.find(x => x.id === n.ring).label;
      const label = `${n.label}. ${ringLabel} orbit. ${n.metric}. Press Enter to inspect.`;
      return `<button type="button" class="v5node" data-id="${n.id}" data-ring="${n.ring}" aria-pressed="false" aria-label="${esc(label)}"><span class="v5node__glyph" aria-hidden="true"></span><span class="v5node__label"><b>${esc(n.label)}</b><span>${esc(n.metric)}</span></span></button>`;
    }).join('');
    RINGS.flatMap(r => ringNodes[r.id]).forEach(n => {
      const el = $(`.v5node[data-id="${n.id}"]`, nodesEl);
      nodeEls.set(n.id, el);
      el.addEventListener('click', e => { e.stopPropagation(); selectNode(n.id, { focusNode: false }); });
      el.addEventListener('pointerenter', () => { state.hoverNode = n.id; declutterLabels(true); });
      el.addEventListener('pointerleave', () => { if (state.hoverNode === n.id) { state.hoverNode = null; declutterLabels(true); } });
      el.addEventListener('focus', () => {
        if (state.ring && state.ring !== n.ring) { state.ring = null; syncLegend(); syncClasses(); }
        declutterLabels(true);
      });
      el.addEventListener('blur', () => declutterLabels(true));
    });
  }
  function buildEdges() {
    linksSvg.innerHTML = EDGES.map(e => `<g class="lg lg--${e.type}" data-edge="${e.id}"><path class="hit" d=""></path><path class="lnk lnk--${e.type}" d=""></path></g>`).join('');
    EDGES.forEach(e => {
      const g = $(`.lg[data-edge="${e.id}"]`, linksSvg);
      edgeEls.set(e.id, { g, paths: $$('path', g) });
    });
  }
  function buildTelemetry() {
    const nih = D.chats.find(c => c.name === 'Niharika');
    const nihTotal = nih ? nih.total : 62344;
    const allMsgs = D.meta.inventory.messages;
    const documented = EDGES.filter(e => e.type === 'documented').length;
    const inferred = EDGES.length - documented;
    const activeDays = 207;
    const spanDays = Math.round((Date.parse('2026-12-15T00:00:00Z') - Date.parse('2026-02-17T00:00:00Z')) / 864e5) + 1;
    const rows = [
      { label: 'Messages from Niharika', value: Math.round(nihTotal / allMsgs * 100) + '%', v: nihTotal / allMsgs, cls: '', sub: `${fmtNum(nihTotal)} of ${fmtNum(allMsgs)} messages in the Life Timeline index. Transfer export: 66,591 messages.` },
      { label: 'Links documented', value: `${documented} of ${EDGES.length}`, v: documented / EDGES.length, cls: 'tele__fill--gold', sub: `${inferred} dotted links are unverified analyst notes, not findings. Every documented link cites its source in the record sheet.` },
      { label: 'Active days in the transfer export', value: `${activeDays} of ${spanDays}`, v: activeDays / spanDays, cls: 'tele__fill--ice', sub: '17 Feb to 15 Dec 2026 with 24-hour timestamps. Real remaining gap: 3 Sep to 11 Oct 2026.' }
    ];
    $('#v5-telemetry').innerHTML = rows.map(r => `<div class="tele__row"><div class="tele__top"><span>${esc(r.label)}</span><b>${esc(r.value)}</b></div><div class="tele__track" role="img" aria-label="${esc(r.label + ': ' + r.value)}"><div class="tele__fill ${r.cls}" style="--v:${r.v.toFixed(3)}"></div></div><p class="tele__sub">${esc(r.sub)}</p></div>`).join('');
    $('#v5-states').innerHTML = C.states.map(s => `<li>${esc(s)}</li>`).join('');
    $('#v5-sourcenote').textContent = C.sourceNote;
    $('#v5-core-count').textContent = `${NODES.length} records / ${EDGES.length} links`;
    $('#v5-core').setAttribute('aria-label', `Evidence orbits core: ${NODES.length} records and ${EDGES.length} links`);
  }
  function buildTicker() {
    const items = D.timeline.map(e => `<span class="v5ticker__item"><b>${esc(e.date)}</b>${esc(e.title)}</span>`).join('');
    $('#v5-ticker-track').innerHTML = `<span class="v5ticker__half">${items}</span><span class="v5ticker__half" aria-hidden="true">${items}</span>`;
  }

  /* ------------------------------------------------------------ label declutter */
  let declutterTick = 0;
  function labelWidth(n) { return Math.max(n.label.length * 6.9, n.metric.length * 5.7) + 12; }
  function rectsHit(a, b, pad) { return a.x1 < b.x2 + pad && a.x2 > b.x1 - pad && a.y1 < b.y2 + pad && a.y2 > b.y1 - pad; }
  function declutterLabels(force) {
    if (isNarrow()) { nodeEls.forEach(el => el.classList.remove('label-off', 'label-r', 'label-l')); return; }
    if (!force && (declutterTick++ % 10) !== 0) return;
    const placed = [{ x1: -72, y1: -72, x2: 72, y2: 72 }]; // core keep-out
    const mainRect = main.getBoundingClientRect();
    document.querySelectorAll('.hud-card, .v5-zoom, .v5ticker').forEach(card => {
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      placed.push({
        x1: (r.left - mainRect.left - view.cx) / view.zoom, y1: (r.top - mainRect.top - view.cy) / view.zoom,
        x2: (r.right - mainRect.left - view.cx) / view.zoom, y2: (r.bottom - mainRect.top - view.cy) / view.zoom
      });
    });
    const glyphs = [];
    for (const id of flatOrder) { const p = view.pos[id]; if (p) glyphs.push({ id, x1: p.x - 9, y1: p.y - 9, x2: p.x + 9, y2: p.y + 9 }); }
    const active = document.activeElement;
    const order = flatOrder.slice().sort((a, b) => {
      const score = id => {
        if (state.selNode === id) return 5000;
        if (state.hoverNode === id) return 4000;
        if (nodeEls.get(id) === active) return 3500;
        const n = nodeById.get(id);
        const base = { record: 400, builds: 300, practice: 200, people: 100 }[n.ring];
        return base + ringNodes[n.ring].indexOf(n);
      };
      return score(b) - score(a);
    });
    for (const id of order) {
      const n = nodeById.get(id), el = nodeEls.get(id), p = view.pos[id];
      if (!p || !el) continue;
      const hw = labelWidth(n) / 2;
      const candidates = [
        { cls: 'label-up', rect: { x1: p.x - hw, y1: p.y - 38, x2: p.x + hw, y2: p.y - 8 } },
        { cls: '', rect: { x1: p.x - hw, y1: p.y + 8, x2: p.x + hw, y2: p.y + 38 } },
        { cls: 'label-r', rect: { x1: p.x + 8, y1: p.y - 15, x2: p.x + 8 + hw * 2, y2: p.y + 15 } },
        { cls: 'label-l', rect: { x1: p.x - 8 - hw * 2, y1: p.y - 15, x2: p.x - 8, y2: p.y + 15 } }
      ];
      const preferUp = n.ring === 'practice' || n.ring === 'record';
      const forced = state.selNode === id || state.hoverNode === id || el === active;
      const outward = p.y <= 0 ? candidates[0] : candidates[1];
      const tryOrder = forced ? [outward] : (preferUp ? [candidates[0], candidates[2], candidates[3], candidates[1]] : [candidates[1], candidates[2], candidates[3], candidates[0]]);
      let chosen = null;
      if (forced) {
        chosen = outward;
      } else {
        for (const cand of tryOrder) {
          let ok = true;
          for (const q of placed) { if (rectsHit(cand.rect, q, 4)) { ok = false; break; } }
          if (ok) for (const g of glyphs) { if (g.id !== id && rectsHit(cand.rect, g, 2)) { ok = false; break; } }
          if (ok) { chosen = cand; break; }
        }
      }
      el.classList.remove('label-up', 'label-r', 'label-l');
      if (chosen) {
        if (chosen.cls) el.classList.add(chosen.cls);
        el.classList.remove('label-off');
        placed.push(chosen.rect);
      } else {
        el.classList.add('label-off');
      }
    }
  }

  /* ------------------------------------------------------------ layout and scene */
  function layout() {
    const r = main.getBoundingClientRect();
    const W = r.width, H = r.height; if (!W || !H) return;
    view.W = W; view.H = H;
    const narrow = isNarrow();
    let Rmax;
    if (narrow) Rmax = Math.max(110, Math.min(W * 0.42, W <= 640 ? (H * 0.5 - 196) / (2 * RY) : (H * 0.5 - 170) / (2 * RY)));
    else {
      const halfGap = (W - 726) / 2;
      Rmax = Math.max(140, Math.min(400, halfGap - 54, ((H - 38) / 2 - 86) / RY));
    }
    view.Rmax = Rmax;
    const orbitLine = RINGS.map(rg => {
      const rx = Rmax * RING_FACTOR[rg.id], ry = rx * RY;
      return `<ellipse class="orbit" data-ring="${rg.id}" cx="0" cy="0" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"></ellipse>`;
    }).join('');
    const plateRx = Rmax + 26, plateRy = plateRx * RY;
    const ticks = Array.from({ length: 24 }, (_, i) => {
      const a = i * Math.PI / 12, c = Math.cos(a), s = Math.sin(a);
      const x1 = (plateRx + 4) * c, y1 = (plateRy + 4) * s, x2 = (plateRx + 11) * c, y2 = (plateRy + 11) * s;
      return `<line class="tick" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"></line>`;
    }).join('');
    orbitsSvg.innerHTML = `
      <line class="axis" x1="${(-plateRx - 14).toFixed(1)}" y1="0" x2="${(plateRx + 14).toFixed(1)}" y2="0"></line>
      <line class="axis" x1="0" y1="${(-plateRy - 14).toFixed(1)}" x2="0" y2="${(plateRy + 14).toFixed(1)}"></line>
      <ellipse class="plate" cx="0" cy="0" rx="${plateRx.toFixed(1)}" ry="${plateRy.toFixed(1)}"></ellipse>
      ${ticks}${orbitLine}`;
    const detailOpen = !!(state.selNode || state.selEdge);
    view.tcx = W / 2;
    view.tcy = narrow ? (detailOpen ? H * 0.32 : H * 0.50) : (H - 38) / 2 + 2;
    if (!view.init) { view.cx = view.tcx; view.cy = view.tcy; view.init = true; }
    syncLegend();
    syncHud();
    updateScene();
    kick();
  }

  function updateScene() {
    const pos = view.pos;
    for (const ring of RINGS) {
      const list = ringNodes[ring.id], n = list.length;
      const rx = view.Rmax * RING_FACTOR[ring.id], ry = rx * RY;
      for (let i = 0; i < n; i++) {
        const node = list[i];
        const a = view.rot[ring.id] + i * (Math.PI * 2 / n);
        const cs = Math.cos(a), sn = Math.sin(a);
        const x = rx * cs, y = ry * sn;
        const depth = 0.86 + 0.16 * ((sn + 1) / 2);
        pos[node.id] = { x, y, sn };
        const el = nodeEls.get(node.id); if (!el) continue;
        el.style.left = x.toFixed(1) + 'px';
        el.style.top = y.toFixed(1) + 'px';
        el.style.transform = `translate(-50%,-50%) scale(${depth.toFixed(3)})`;
        let z = sn >= 0 ? 26 + Math.round(sn * 7) : 18 + Math.round((sn + 1) * 4);
        if (state.selNode === node.id) z = 40;
        else if (state.hoverNode === node.id) z = 38;
        el.style.zIndex = String(z);
      }
    }
    EDGES.forEach((e, i) => {
      const a = pos[e.from], b = pos[e.to], rec = edgeEls.get(e.id);
      if (!a || !b || !rec) return;
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const bend = Math.min(34, len * 0.12) * (i % 2 ? -1 : 1);
      const cx = (a.x + b.x) / 2 + (-dy / len) * bend, cy = (a.y + b.y) / 2 + (dx / len) * bend;
      const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      rec.paths[0].setAttribute('d', d); rec.paths[1].setAttribute('d', d);
    });
    plane.style.transform = `translate3d(${(view.cx).toFixed(2)}px,${(view.cy).toFixed(2)}px,0) scale(${view.zoom.toFixed(4)})`;
    const pct = Math.round(view.tzoom * 100);
    if (zoomPct && zoomPct.textContent !== pct + '%') zoomPct.textContent = pct + '%';
    declutterLabels(false);
  }

  function syncClasses() {
    const selN = state.selNode, selE = state.selEdge;
    const neighbours = new Set();
    if (selN) { neighbours.add(selN); EDGES.forEach(e => { if (e.from === selN) neighbours.add(e.to); if (e.to === selN) neighbours.add(e.from); }); }
    nodeEls.forEach((el, id) => {
      const n = nodeById.get(id);
      let lit = false, dim = false;
      if (selN) { lit = neighbours.has(id); dim = !lit; }
      else if (selE) { const e = edgeById.get(selE); lit = e && (e.from === id || e.to === id); dim = !lit; }
      else if (state.ring) { lit = n.ring === state.ring; dim = !lit; }
      el.classList.toggle('is-selected', selN === id);
      el.classList.toggle('is-lit', lit);
      el.classList.toggle('is-dim', dim);
      el.setAttribute('aria-pressed', String(selN === id));
    });
    edgeEls.forEach((rec, id) => {
      const e = edgeById.get(id);
      let lit = false, dim = false;
      if (selN) { lit = e.from === selN || e.to === selN; dim = !lit; }
      else if (selE) { lit = e.id === selE; dim = !lit; }
      else if (state.ring) { lit = nodeById.get(e.from).ring === state.ring || nodeById.get(e.to).ring === state.ring; dim = !lit; }
      rec.g.classList.toggle('is-lit', lit);
      rec.g.classList.toggle('is-dim', dim);
    });
    syncLegend();
    declutterLabels(true);
  }

  /* ------------------------------------------------------------ animation loop */
  let raf = 0, lastTs = 0, visible = true;
  function activeMotion() {
    return state.playing || Math.abs(view.tzoom - view.zoom) > 0.0006 || Math.abs(view.tcx - view.cx) > 0.2 || Math.abs(view.tcy - view.cy) > 0.2 || Math.abs(view.vrot) > 0.0005;
  }
  function kick() {
    if (!raf && visible && !document.hidden) { lastTs = 0; raf = requestAnimationFrame(frame); }
  }
  function frame(ts) {
    raf = 0;
    if (!visible || document.hidden) { lastTs = 0; return; }
    const dt = Math.min(50, lastTs ? ts - lastTs : 16); lastTs = ts;
    const k = 1 - Math.exp(-dt / 1000 * 9);
    if (reduced) {
      view.zoom = view.tzoom; view.cx = view.tcx; view.cy = view.tcy;
    } else {
      view.zoom += (view.tzoom - view.zoom) * k; view.cx += (view.tcx - view.cx) * k; view.cy += (view.tcy - view.cy) * k;
      if (Math.abs(view.tzoom - view.zoom) < 0.0005) view.zoom = view.tzoom;
      if (Math.abs(view.tcx - view.cx) < 0.2) view.cx = view.tcx;
      if (Math.abs(view.tcy - view.cy) < 0.2) view.cy = view.tcy;
    }
    if (state.playing && !view.dragging) {
      for (const ring of RINGS) view.rot[ring.id] += RING_SPEED[ring.id] * dt / 1000;
    }
    if (!view.dragging && Math.abs(view.vrot) > 0.0004) {
      for (const ring of RINGS) view.rot[ring.id] += view.vrot * dt / 1000;
      view.vrot *= Math.exp(-dt / 1000 * 2.4);
    } else if (!view.dragging) view.vrot = 0;
    updateScene();
    if (activeMotion()) raf = requestAnimationFrame(frame); else lastTs = 0;
  }

  /* ------------------------------------------------------------ selection and record sheet */
  function syncHud() {
    const narrow = isNarrow();
    const hasDetail = !!(state.selNode || state.selEdge);
    teleView.hidden = hasDetail;
    detailEl.hidden = !hasDetail;
    const open = narrow && (hasDetail || state.infoOpen);
    rightCard.classList.toggle('is-open', open);
    infoToggle.setAttribute('aria-expanded', String(open));
    infoToggle.textContent = hasDetail ? 'Close record' : state.infoOpen ? 'Hide counts' : 'Counts & about';
    infoClose.hidden = !open;
  }
  function nodeDetailHTML(n) {
    const ring = RINGS.find(r => r.id === n.ring);
    const edges = EDGES.filter(e => e.from === n.id || e.to === n.id);
    const openHref = n.href ? '../' + n.href : null;
    const jumpLabel = n.jump.startsWith('#wall') ? 'Show on evidence wall' : n.jump.startsWith('#examine') ? 'Examine document' : n.jump.startsWith('#catalogue') ? 'Open catalogue' : 'Open in Life Timeline';
    return `<div class="det">
      <div class="det__head">
        <div><span class="det__eyebrow">${esc(ring.label)} orbit · ${esc(n.metric)}</span><h2 id="v5-det-title">${esc(n.label)}</h2></div>
        <button type="button" class="det__close" data-v5-close aria-label="Close record and return to counts">×</button>
      </div>
      <div class="det__badges"><span class="det__badge">${esc(ring.label)} orbit</span><span class="det__badge">${edges.length} link${edges.length === 1 ? '' : 's'}</span></div>
      <p class="det__summary">${esc(n.summary)}</p>
      <dl class="det__facts">${n.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <div class="det__actions">
        ${openHref ? `<a class="v5btn v5btn--ember" href="${openHref}" target="_blank" rel="noopener">Open source <span aria-hidden="true">↗</span></a>` : ''}
        <a class="v5btn" href="../index.html${n.jump}">${esc(jumpLabel)}</a>
      </div>
      <h3 class="det__h">Provenance</h3>
      <div class="det__prov"><code>${esc(n.provenance)}</code><button type="button" class="det__copy" data-v5-copy="${esc(n.provenance)}">Copy</button></div>
      <h3 class="det__h">Connections <span>${edges.length}</span></h3>
      <div class="det__rels">${edges.map(e => {
        const other = nodeById.get(e.from === n.id ? e.to : e.from);
        return `<button type="button" class="det__rel" data-v5-node="${other.id}"><span><i class="${e.type === 'inferred' ? 'inferred' : ''}" aria-hidden="true"></i>${e.type === 'inferred' ? 'Unverified' : 'Documented'} · ${e.id}</span><strong>${esc(other.label)}</strong><em>${esc(e.label)}</em></button>`;
      }).join('')}</div>
    </div>`;
  }
  function edgeDetailHTML(e) {
    const a = nodeById.get(e.from), b = nodeById.get(e.to);
    const inferred = e.type === 'inferred';
    return `<div class="det">
      <div class="det__head">
        <div><span class="det__eyebrow">Link ${e.id}</span><h2 id="v5-det-title">${esc(e.label)}</h2></div>
        <button type="button" class="det__close" data-v5-close aria-label="Close link and return to counts">×</button>
      </div>
      <div class="det__badges"><span class="det__badge det__badge--${e.type}"><i aria-hidden="true"></i>${inferred ? 'Unverified, dotted' : 'Documented, solid'}</span><span class="det__badge">${esc(a.label)} to ${esc(b.label)}</span></div>
      <p class="det__summary">${esc(e.why)}</p>
      <h3 class="det__h">Endpoints</h3>
      <div class="det__endpoints">
        <button type="button" class="det__rel" data-v5-node="${a.id}"><span>${esc(a.ring)} orbit</span><strong>${esc(a.label)}</strong><em>${esc(a.metric)}</em></button>
        <button type="button" class="det__rel" data-v5-node="${b.id}"><span>${esc(b.ring)} orbit</span><strong>${esc(b.label)}</strong><em>${esc(b.metric)}</em></button>
      </div>
      <h3 class="det__h">Where this comes from</h3>
      <div class="det__prov"><code>${esc(e.evidence)}</code><button type="button" class="det__copy" data-v5-copy="${esc(e.evidence)}">Copy</button></div>
      <p class="det__summary" style="margin-top:10px">${inferred ? 'Dotted links are analyst observations with no citation. They are shown apart from documented links and are never presented as findings.' : 'Solid links cite a named archive record. Open either endpoint to read its provenance, or check the source path above.'}</p>
    </div>`;
  }
  function selectNode(id, opts = {}) {
    const n = nodeById.get(id); if (!n) return;
    state.selNode = id; state.selEdge = null; state.ring = null; state.infoOpen = false;
    detailEl.innerHTML = nodeDetailHTML(n);
    syncClasses(); syncHud(); updateScene();
    const narrow = isNarrow();
    view.tcy = narrow ? view.H * 0.32 : (view.H - 38) / 2 + 2;
    if (opts.focusNode) { const el = nodeEls.get(id); if (el) el.focus({ preventScroll: true }); }
    kick();
    srSay(`${n.label} selected. ${n.metric}.`);
  }
  function selectEdge(id) {
    const e = edgeById.get(id); if (!e) return;
    state.selEdge = id; state.selNode = null; state.ring = null; state.infoOpen = false;
    detailEl.innerHTML = edgeDetailHTML(e);
    syncClasses(); syncHud(); updateScene();
    const narrow = isNarrow();
    view.tcy = narrow ? view.H * 0.32 : (view.H - 38) / 2 + 2;
    kick();
    srSay(`${e.type === 'inferred' ? 'Unverified link' : 'Documented link'}: ${e.label}.`);
  }
  function clearSelection() {
    const had = state.selNode || state.selEdge || state.infoOpen;
    state.selNode = null; state.selEdge = null; state.infoOpen = false;
    syncClasses(); syncHud(); updateScene();
    view.tcy = isNarrow() ? view.H * 0.50 : (view.H - 38) / 2 + 2;
    kick();
    if (had) srSay('Selection cleared. Counts shown.');
  }
  function escapeAction() {
    if (state.selNode || state.selEdge) { clearSelection(); return; }
    if (state.infoOpen) { state.infoOpen = false; syncHud(); return; }
    if (state.ring) { state.ring = null; syncClasses(); updateScene(); kick(); srSay('Orbit filter cleared.'); }
  }

  /* ------------------------------------------------------------ controls */
  function setZoom(z) {
    view.tzoom = Math.max(0.72, Math.min(1.7, z));
    if (reduced) view.zoom = view.tzoom;
    updateScene(); kick();
  }
  function toggleOrbit() {
    state.playing = !state.playing;
    orbitToggle.setAttribute('aria-pressed', String(state.playing));
    orbitToggle.textContent = state.playing ? 'Pause orbit' : 'Resume orbit';
    if (!state.playing) view.vrot = 0;
    srSay(state.playing ? 'Orbit playing.' : 'Orbit paused.');
    kick();
  }
  function resetView() {
    state.selNode = null; state.selEdge = null; state.infoOpen = false; state.ring = null;
    view.tzoom = 1; if (reduced) view.zoom = 1;
    RINGS.forEach(r => { view.rot[r.id] = ROT_START[r.id]; });
    view.vrot = 0;
    syncClasses(); syncHud(); updateScene(); kick();
    srSay('Chart view reset.');
  }
  function toggleRing(id) {
    if (state.selNode || state.selEdge || state.infoOpen) { state.selNode = null; state.selEdge = null; state.infoOpen = false; syncHud(); }
    state.ring = state.ring === id ? null : id;
    syncClasses(); updateScene(); kick();
    const r = RINGS.find(x => x.id === state.ring);
    srSay(state.ring ? `Showing the ${r.label} orbit: ${ringNodes[r.id].length} records.` : 'All orbits shown.');
  }
  function cycleNodes(dir) {
    if (!flatOrder.length) return;
    const i = state.selNode ? flatOrder.indexOf(state.selNode) : (dir > 0 ? -1 : 0);
    const id = flatOrder[(i + dir + flatOrder.length) % flatOrder.length];
    selectNode(id, { focusNode: true });
  }
  async function copyText(text, btn) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = false; }
    if (!ok) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px'; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      ta.remove();
    }
    if (btn) { const old = btn.textContent; btn.textContent = ok ? 'Copied' : 'Failed'; clearTimeout(btn._t); btn._t = setTimeout(() => { btn.textContent = old; }, 1400); }
    srSay(ok ? 'Copied to clipboard.' : 'Copy failed.');
  }

  orbitToggle.setAttribute('aria-pressed', String(state.playing));
  orbitToggle.textContent = state.playing ? 'Pause orbit' : 'Resume orbit';
  orbitToggle.addEventListener('click', toggleOrbit);
  filterClear.addEventListener('click', () => { state.ring = null; syncClasses(); updateScene(); kick(); srSay('All orbits shown.'); });
  infoToggle.addEventListener('click', () => {
    if (state.selNode || state.selEdge) { clearSelection(); return; }
    state.infoOpen = !state.infoOpen; syncHud();
  });
  infoClose.addEventListener('click', clearSelection);
  $('#ring-legend').addEventListener('click', e => { const b = e.target.closest('.ringbtn'); if (b) toggleRing(b.dataset.ring); });
  $('#v5-zoom-in').addEventListener('click', () => setZoom(view.tzoom * 1.16));
  $('#v5-zoom-out').addEventListener('click', () => setZoom(view.tzoom / 1.16));
  $('#v5-reset').addEventListener('click', resetView);
  linksSvg.addEventListener('click', e => { const g = e.target.closest('.lg'); if (!g) return; e.stopPropagation(); selectEdge(g.dataset.edge); });
  detailEl.addEventListener('click', e => {
    const close = e.target.closest('[data-v5-close]'); if (close) { clearSelection(); return; }
    const copy = e.target.closest('[data-v5-copy]'); if (copy) { copyText(copy.dataset.v5Copy, copy); return; }
    const rel = e.target.closest('[data-v5-node]'); if (rel) selectNode(rel.dataset.v5Node, { focusNode: true });
  });
  main.addEventListener('wheel', e => {
    if (e.target.closest('.hud-card, .v5ticker, .v5-zoom')) return;
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY;
    setZoom(view.tzoom * Math.exp(-dy * 0.0012));
  }, { passive: false });

  let drag = null;
  main.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('button, a, summary, .hud-card, .v5ticker, .v5-zoom, .v5-links .hit')) return;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, rot: Object.assign({}, view.rot), moved: false, lastX: e.clientX, lastT: performance.now(), vel: 0 };
    view.dragging = true; view.vrot = 0;
    try { main.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    main.classList.add('is-dragging');
  });
  main.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 5) drag.moved = true;
    if (!drag.moved) return;
    const delta = dx / Math.max(180, view.Rmax * 1.5);
    for (const ring of RINGS) view.rot[ring.id] = drag.rot[ring.id] + delta;
    const now = performance.now(), dt = Math.max(8, now - drag.lastT);
    drag.vel = (e.clientX - drag.lastX) / dt * 1000 / Math.max(180, view.Rmax * 1.5);
    drag.lastX = e.clientX; drag.lastT = now;
    updateScene();
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const moved = drag.moved;
    if (moved && performance.now() - drag.lastT < 90) view.vrot = Math.max(-2.2, Math.min(2.2, drag.vel));
    drag = null; view.dragging = false;
    main.classList.remove('is-dragging');
    try { main.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (!moved && e.type === 'pointerup') { if (state.selNode || state.selEdge || state.infoOpen) clearSelection(); }
    kick();
  }
  main.addEventListener('pointerup', endDrag);
  main.addEventListener('pointercancel', endDrag);

  document.addEventListener('keydown', e => {
    const ae = document.activeElement;
    const typing = ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable);
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    const onControl = ae && /^(BUTTON|A|SUMMARY)$/.test(ae.tagName);
    if (e.key === 'Escape') { e.preventDefault(); escapeAction(); return; }
    if (e.key === ' ' || e.code === 'Space') { if (onControl) return; e.preventDefault(); toggleOrbit(); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); if (state.selNode || state.selEdge) cycleNodes(1); else { for (const r of RINGS) view.rot[r.id] += 0.12; updateScene(); kick(); } return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); if (state.selNode || state.selEdge) cycleNodes(-1); else { for (const r of RINGS) view.rot[r.id] -= 0.12; updateScene(); kick(); } return; }
    if (e.key === '+' || e.key === '=') { e.preventDefault(); setZoom(view.tzoom * 1.16); return; }
    if (e.key === '-' || e.key === '_') { e.preventDefault(); setZoom(view.tzoom / 1.16); return; }
    if (e.key === '0' || e.key === 'r' || e.key === 'R') { e.preventDefault(); resetView(); }
  });

  let onScreen = true;
  function syncVisibility() {
    visible = onScreen && !document.hidden;
    ticker.classList.toggle('is-paused', !visible);
    if (!visible) { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    else kick();
  }
  document.addEventListener('visibilitychange', syncVisibility);
  if (window.IntersectionObserver) new IntersectionObserver(entries => { onScreen = entries[0].isIntersecting; syncVisibility(); }, { threshold: 0.02 }).observe(main);

  let layoutRaf = 0;
  function requestLayout() {
    if (layoutRaf) return;
    layoutRaf = requestAnimationFrame(() => { layoutRaf = 0; layout(); });
  }
  if (window.ResizeObserver) new ResizeObserver(requestLayout).observe(main);
  else window.addEventListener('resize', requestLayout);
  reduceQuery.addEventListener?.('change', ev => {
    reduced = ev.matches;
    if (reduced) { view.zoom = view.tzoom; }
    kick();
  });

  buildLegend(); buildNodes(); buildEdges(); buildTelemetry(); buildTicker();
  syncClasses(); syncHud(); layout();
})();
