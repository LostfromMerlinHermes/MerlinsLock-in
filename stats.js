// Stats (proposals/social-v1, option A « Le relevé », polished in social-v2: A + records + month calendar): the top of
// You › Stats. The total with its change and a 12-period line; a week is one stacked bar per day (they rise when the period
// opens), a month is a calendar where darker days mean more focus; both are coloured by subject or by energy. Touching a
// day opens it in a card (hour line + sessions); the share is a ring, with three records under it. Pure drawing from a list of sessions, worked out on the device, so it
// works offline. The same view draws a friend's summary later (src.own false: no titles and no energy, which are never shared).
// API: ML.statsMount(el, src) draws into el and keeps its own state (period, colouring, selected day) per src.key;
// ML.statsOwn() is the src for my own sessions.
(() => {
  'use strict';
  const { S, t, esc, on, dayKey, parseDay, today } = ML;

  ML.addStrings({
    fr: {
      sx_week: 'Semaine', sx_month: 'Mois', sx_subject: 'Matière', sx_prev: 'Période précédente', sx_next: 'Période suivante',
      sx_vs_w: '{d} sur la semaine d’avant', sx_vs_m: '{d} sur le mois d’avant', sx_vs_w_now: '{d} sur la semaine dernière au même point', sx_vs_m_now: '{d} sur le mois dernier au même point',
      sx_same: 'autant', sx_avg: 'moy. {d}', sx_a_day: '{d} par jour', sx_day_n: '{d} · {n} sessions', sx_day_1: '{d} · 1 session', sx_day_none: 'Pas de focus ce jour-là.',
      sx_by_sub: 'Par matière', sx_by_en: 'Par {e}', sx_nosub: 'Sans matière', sx_until: 'jusqu’à {h}', sx_more: '+{n} autres sessions',
      sx_empty: 'Ta première session lancera tes stats.', sx_year: 'Depuis la rentrée', sx_year_v: '{m} sur {n} semaines', sx_chart: 'Temps de focus par jour', sx_bar: '{day} : {d}', sx_none_period: 'Rien sur cette période.',
      sx_12w: '12 semaines', sx_12m: '12 mois', sx_best: 'Meilleur jour', sx_longest: 'Plus longue', sx_of: '{a} sur {b}', sx_sessions: 'sessions', sx_cal: 'Temps de focus du mois',
    },
    en: {
      sx_week: 'Week', sx_month: 'Month', sx_subject: 'Subject', sx_prev: 'Previous period', sx_next: 'Next period',
      sx_vs_w: '{d} on the week before', sx_vs_m: '{d} on the month before', sx_vs_w_now: '{d} on last week at this point', sx_vs_m_now: '{d} on last month at this point',
      sx_same: 'the same', sx_avg: 'avg {d}', sx_a_day: '{d} a day', sx_day_n: '{d} · {n} sessions', sx_day_1: '{d} · 1 session', sx_day_none: 'No focus that day.',
      sx_by_sub: 'By subject', sx_by_en: 'By {e}', sx_nosub: 'No subject', sx_until: 'until {h}', sx_more: '+{n} more sessions',
      sx_empty: 'Your first session will start your stats.', sx_year: 'Since the school year began', sx_year_v: '{m} over {n} weeks', sx_chart: 'Focus time per day', sx_bar: '{day}: {d}', sx_none_period: 'Nothing in this period.',
      sx_12w: '12 weeks', sx_12m: '12 months', sx_best: 'Best day', sx_longest: 'Longest', sx_of: '{a} of {b}', sx_sessions: 'sessions', sx_cal: 'Focus time this month',
    },
  });

  const NONE = '_';
  const views = {}; // per src.key: { per: 'week' | 'month', by: 'sub' | 'en', off: 0, sel: dayKey }
  const view = key => views[key] || (views[key] = { per: 'week', by: 'sub', off: 0, sel: null });
  const dur = m => (ML.fmtDur ? ML.fmtDur(Math.round(m)) : ML.fmtMins(m));
  const hm = ms => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const loc = () => ML.locale();
  const startOf = s => s.start || (s.at - s.mins * 60000);

  /* ---------- the period ---------- */
  function period(v) {
    const now = parseDay(today());
    let first, n;
    if (v.per === 'month') { first = new Date(now.getFullYear(), now.getMonth() + v.off, 1); n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(); }
    else { first = new Date(now); first.setDate(now.getDate() - ((now.getDay() + 6) % 7) + 7 * v.off); n = 7; }
    const days = Array.from({ length: n }, (_, i) => { const d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i); return { key: dayKey(d), date: d, s: [] }; });
    const end = new Date(first.getFullYear(), first.getMonth(), first.getDate() + n);
    return { days, from: first.getTime(), to: end.getTime(), current: v.off === 0 };
  }
  const prevPeriod = v => period(Object.assign({}, v, { off: v.off - 1 }));
  function fill(p, list) {
    const idx = {}; p.days.forEach((d, i) => { idx[d.key] = i; });
    list.forEach(s => { const st = s.start; if (st < p.from || st >= p.to) return; const i = idx[dayKey(new Date(st))]; if (i != null) p.days[i].s.push(s); });
    p.days.forEach(d => { d.s.sort((a, b) => a.start - b.start); d.mins = d.s.reduce((a, x) => a + x.mins, 0); });
    p.total = p.days.reduce((a, d) => a + d.mins, 0);
    return p;
  }

  /* ---------- colours and names ---------- */
  function keyOf(src, s, by) { return by === 'en' ? (s.en || NONE) : (s.sub && src.subject(s.sub) ? s.sub : NONE); }
  function colorOf(src, k, by) {
    if (k === NONE) return 'var(--dim)';
    if (by === 'en') return (ML.MOODS[k] && ML.MOODS[k].color) || 'var(--mist)';
    const x = src.subject(k); return (x && x.color) || 'var(--mist)';
  }
  function nameOf(src, k, by) {
    if (k === NONE) return by === 'en' ? '–' : t('sx_nosub');
    if (by === 'en') return t('mood_' + k);
    const x = src.subject(k); return (x && x.name) || t('sx_nosub');
  }

  /* ---------- pieces ---------- */
  function bars(src, v, p, sel) {
    const top0 = Math.max(60, ...p.days.map(d => d.mins));
    const step = top0 <= 180 ? 60 : top0 <= 420 ? 120 : 240, top = Math.ceil(top0 / step) * step;
    const pct = m => (m / top * 100).toFixed(2) + '%';
    const elapsed = p.current ? p.days.filter(d => d.key <= today()).length : p.days.length;
    const avg = elapsed ? p.total / elapsed : 0;
    const lines = []; for (let m = step; m <= top; m += step) lines.push(`<i class="sx-gl" style="bottom:${pct(m)}"><span>${m / 60} h</span></i>`);
    const avgLine = avg >= 1 ? `<i class="sx-avg" style="bottom:${pct(avg)}"><span>${esc(t('sx_avg', { d: dur(avg) }))}</span></i>` : '';
    const cols = p.days.map(d => {
      const segs = order(src, v, d).map(([k, m]) => `<i style="height:${pct(m)};background:${colorOf(src, k, v.by)}"></i>`).join('');
      const on = d.key === sel, value = on && d.mins ? `<span class="sx-v" style="bottom:calc(${pct(d.mins)} + 6px)">${esc(dur(d.mins))}</span>` : '';
      return `<button type="button" class="sx-bar${on ? ' on' : ''}" data-sxday="${d.key}" ${d.key > today() ? 'disabled' : ''} aria-pressed="${on}" aria-label="${esc(dayLabel(d))}"><span class="sx-stack">${segs}</span>${value}</button>`;
    }).join('');
    const labs = p.days.map(d => `<span class="${d.key === sel ? 'on' : ''}${d.key === today() ? ' now' : ''}">${esc(d.date.toLocaleDateString(loc(), { weekday: 'short' }).replace('.', ''))}</span>`).join('');
    return `<div class="sx-chart" role="group" aria-label="${esc(t('sx_chart'))}" style="--n:${p.days.length}">
      <div class="sx-plot">${lines.join('')}${avgLine}<div class="sx-cols">${cols}</div></div>
      <div class="sx-x">${labs}</div></div>`;
  }
  // A day's minutes per subject (or energy), biggest first, « no subject » last
  function order(src, v, d) {
    const per = {}; d.s.forEach(s => { const k = keyOf(src, s, v.by); per[k] = (per[k] || 0) + s.mins; });
    return Object.keys(per).sort((a, b) => (a === NONE) - (b === NONE) || per[b] - per[a]).map(k => [k, per[k]]);
  }
  const dayLabel = d => t('sx_bar', { day: d.date.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }), d: d.mins ? dur(d.mins) : '0' });

  // The month as a calendar: the shade says how much of the daily goal (or of the month's best day) was done,
  // the thin strip at the bottom of a day shows its subjects (or energies)
  function cal(src, v, p, sel) {
    const goal = src.own && ML.dayGoal ? ML.dayGoal() : 0, ref = goal || Math.max(60, ...p.days.map(d => d.mins));
    const lead = (p.days[0].date.getDay() + 6) % 7;
    const heads = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(loc(), { weekday: 'narrow' })); // 1 Jan 2024 was a Monday
    const cells = p.days.map((d, i) => {
      const f = d.mins / ref, lv = !d.mins ? 0 : f < .25 ? 1 : f < .5 ? 2 : f < .85 ? 3 : 4, on = d.key === sel;
      const strip = d.mins ? `<i class="sx-cs">${order(src, v, d).map(([k, m]) => `<i style="flex:${m};background:${colorOf(src, k, v.by)}"></i>`).join('')}</i>` : '';
      return `<button type="button" class="sx-cell l${lv}${on ? ' on' : ''}${d.key === today() ? ' now' : ''}" data-sxday="${d.key}" ${d.key > today() ? 'disabled' : ''} aria-pressed="${on}" aria-label="${esc(dayLabel(d))}"><span>${i + 1}</span>${strip}</button>`;
    }).join('');
    return `<div class="sx-cal" role="group" aria-label="${esc(t('sx_cal'))}">${heads.map(h => `<em>${esc(h)}</em>`).join('')}${'<i></i>'.repeat(lead)}${cells}</div>`;
  }

  // The last 12 periods of the same kind, ending with the one shown
  function spark(v, list) {
    const vals = []; for (let i = 11; i >= 0; i--) vals.push(fill(period(Object.assign({}, v, { off: v.off - i })), list).total);
    if (vals.filter(Boolean).length < 2) return '';
    const W = 112, H = 36, mx = Math.max(...vals), X = i => (3 + i * (W - 6) / 11).toFixed(1), Y = m => (H - 4 - m / mx * (H - 10)).toFixed(1);
    const pts = vals.map((m, i) => X(i) + ' ' + Y(m)).join(' L');
    return `<div class="sx-spark"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path class="a" d="M${X(0)} ${H} L${pts} L${X(11)} ${H} Z"/><path class="l" d="M${pts}"/><circle cx="${X(11)}" cy="${Y(vals[11])}" r="3"/></svg><span>${esc(t(v.per === 'month' ? 'sx_12m' : 'sx_12w'))}</span></div>`;
  }

  // Best day, longest session and Flow sessions of the period
  function recs(src, p) {
    const days = p.days.filter(d => d.mins), all = p.days.flatMap(d => d.s);
    if (!all.length) return '';
    const best = days.reduce((a, d) => (d.mins > a.mins ? d : a)), long = all.reduce((a, s) => (s.mins > a.mins ? s : a));
    const lk = keyOf(src, long, 'sub'), lname = lk !== NONE ? nameOf(src, lk, 'sub') : (src.own && long.title) || t('sx_nosub');
    const tile = (lab, val, sub) => `<div><span>${esc(lab)}</span><b>${esc(val)}</b><small>${esc(sub)}</small></div>`;
    const bestTile = tile(t('sx_best'), dur(best.mins), best.date.toLocaleDateString(loc(), { weekday: 'short', day: 'numeric' }));
    if (src.dayOnly) return `<div class="sx-rec">${bestTile}</div>`;
    return `<div class="sx-rec">${bestTile}${tile(t('sx_longest'), dur(long.mins), lname)}${src.flow === false ? '' : tile(t('sx_flow_tag'), t('sx_of', { a: all.filter(s => s.flow).length, b: all.length }), t('sx_sessions'))}</div>`;
  }

  function dayHtml(src, v, d) {
    if (!d) return '';
    const date = d.date.toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short' });
    if (src.dayOnly) return `<div class="sx-day"><div class="sx-lab"><b>${esc(date)}</b><span>${esc(d.mins ? dur(d.mins) : t('sx_day_none'))}</span></div></div>`; // a friend's Focus time: minutes per day only
    const sum = d.mins ? t(d.s.length === 1 ? 'sx_day_1' : 'sx_day_n', { d: dur(d.mins), n: d.s.length }) : '';
    if (!d.s.length) return `<div class="sx-day"><div class="sx-lab"><b>${esc(date)}</b></div><p class="sx-none">${esc(t('sx_day_none'))}</p></div>`;
    const h = ms => { const x = new Date(ms); return x.getHours() + x.getMinutes() / 60; };
    const first = d.s[0].start, lastEnd = Math.max(...d.s.map(s => s.start + s.mins * 60000));
    const dayEnd = h(lastEnd) < h(first) ? 24 : h(lastEnd); // a session past midnight ends the line at 24
    const a = Math.min(7, Math.floor(h(first))), b = Math.max(23, Math.min(24, Math.ceil(dayEnd))), span = b - a;
    const x = v => ((v - a) / span * 100).toFixed(2) + '%';
    const ticks = [8, 12, 16, 20].filter(k => k > a && k < b);
    const line = `<div class="sx-line" aria-hidden="true">${ticks.map(k => `<u style="left:${x(k)}"></u>`).join('')}${d.s.map(s => `<i style="left:${x(h(s.start))};width:${(s.mins / 60 / span * 100).toFixed(2)}%;background:${colorOf(src, keyOf(src, s, v.by), v.by)}"></i>`).join('')}</div>
      <div class="sx-ticks" aria-hidden="true">${ticks.map(k => `<span style="left:${x(k)}">${k}</span>`).join('')}</div>`;
    const MAX = 12, rows = d.s.slice(0, MAX).map(s => {
      const k = keyOf(src, s, 'sub'), sub = k === NONE ? '' : nameOf(src, k, 'sub');
      const title = src.own ? (s.title || sub || t('free_focus')) : (sub || t('sx_nosub'));
      const bits = [src.own && sub && s.title ? sub : '', dur(s.mins), t('sx_until', { h: hm(s.start + s.mins * 60000) })].filter(Boolean);
      return `<li><span class="sx-tm">${hm(s.start)}</span><i class="sx-dot" style="background:${colorOf(src, k, 'sub')}"></i><span class="sx-tx"><b>${esc(title)}</b><small>${esc(bits.join(' · '))}</small></span>${s.flow ? `<span class="sx-chip">${esc(t('sx_flow_tag'))}</span>` : ''}</li>`;
    }).join('');
    return `<div class="sx-day"><div class="sx-lab"><b>${esc(date)}</b><span>${esc(sum)}</span></div>${line}
      <ul class="sx-list">${rows}</ul>${d.s.length > MAX ? `<p class="sx-none">${esc(t('sx_more', { n: d.s.length - MAX }))}</p>` : ''}</div>`;
  }

  function shareHtml(src, v, p) {
    if (!p.total || src.dayOnly) return '';
    const per = {}; p.days.forEach(d => d.s.forEach(s => { const k = keyOf(src, s, v.by); per[k] = (per[k] || 0) + s.mins; }));
    const keys = Object.keys(per).sort((a, b) => (a === NONE) - (b === NONE) || per[b] - per[a]);
    const cut = keys.length > 1 ? 0.7 : 0; // a thin gap between the parts of the ring
    let acc = 0;
    const stops = keys.map(k => { const a = acc; acc += per[k] / p.total * 100; return `${colorOf(src, k, v.by)} ${a.toFixed(2)}% ${Math.max(a, acc - cut).toFixed(2)}%, transparent 0 ${acc.toFixed(2)}%`; }).join(', ');
    return `<div class="sx-share"><div class="sx-lab"><b>${esc(v.by === 'en' ? t('sx_by_en', { e: t('ep_label').toLowerCase() }) : t('sx_by_sub'))}</b></div>
      <div class="sx-ringrow"><div class="sx-ring" aria-hidden="true"><i style="background:conic-gradient(${stops})"></i><b>${esc(dur(p.total))}</b></div><ul>${keys.map(k => `<li>
      <i class="sx-dot" style="background:${colorOf(src, k, v.by)}"></i><span class="sx-nm">${esc(nameOf(src, k, v.by))}</span>
      <b>${esc(dur(per[k]))}</b><small>${Math.round(per[k] / p.total * 100)} %</small></li>`).join('')}</ul></div></div>`;
  }

  function periodLabel(v, p) {
    const f = p.days[0].date, l = p.days[p.days.length - 1].date;
    if (v.per === 'month') return f.toLocaleDateString(loc(), { month: 'long', year: 'numeric' });
    const sameMonth = f.getMonth() === l.getMonth();
    return (sameMonth ? f.getDate() : f.toLocaleDateString(loc(), { day: 'numeric', month: 'short' })) + ' – ' + l.toLocaleDateString(loc(), { day: 'numeric', month: 'short' });
  }

  function vsLine(src, v, p, list) {
    const q = fill(prevPeriod(v), list);
    let prev = q.total, now = false;
    if (p.current) { // compare with the same part of the previous period
      const done = p.days.filter(d => d.key <= today()).length; now = done < p.days.length;
      if (now) prev = q.days.slice(0, done).reduce((a, d) => a + d.mins, 0);
    }
    if (!prev && !p.total) return '';
    const diff = p.total - prev, d = diff === 0 ? t('sx_same') : (diff > 0 ? '+' : '−') + dur(Math.abs(diff));
    const txt = t((v.per === 'month' ? 'sx_vs_m' : 'sx_vs_w') + (now ? '_now' : ''), { d: '\u0001' }).split('\u0001'); // the change goes in a chip
    return `${esc(txt[0])}<b class="sx-chip${diff > 0 ? '' : ' flat'}">${esc(d)}</b>${esc(txt[1] || '')}`;
  }

  /* ---------- draw ---------- */
  function html(src) {
    const v = view(src.key), list = src.sessions();
    if (!list.length) return `<p class="sx-empty">${esc(t('sx_empty'))}</p>`;
    const p = fill(period(v), list);
    const inP = k => p.days.some(d => d.key === k);
    if (!v.sel || !inP(v.sel)) {
      const lastWorked = [...p.days].reverse().find(d => d.mins && d.key <= today());
      v.sel = inP(today()) ? today() : (lastWorked || p.days[p.days.length - 1]).key;
    }
    const sel = p.days.find(d => d.key === v.sel);
    const elapsed = p.current ? p.days.filter(d => d.key <= today()).length : p.days.length;
    const seg = (name, items, cur) => `<div class="seg-toggle sx-seg" role="group">${items.map(([k, l]) => `<button type="button" data-sx${name}="${k}" aria-pressed="${cur === k}">${esc(l)}</button>`).join('')}</div>`;
    const vs = vsLine(src, v, p, list), perDay = p.total ? esc(t('sx_a_day', { d: dur(p.total / Math.max(1, elapsed)) })) : '';
    const chart = !p.total ? `<p class="sx-none">${esc(t('sx_none_period'))}</p>` : v.per === 'month' ? cal(src, v, p, v.sel) : bars(src, v, p, v.sel);
    return `<div class="sx-top">${seg('per', [['week', t('sx_week')], ['month', t('sx_month')]], v.per)}${src.energy ? seg('by', [['sub', t('sx_subject')], ['en', t('ep_label')]], v.by) : ''}</div>
      <div class="sx-head">
        <div class="sx-per"><button type="button" class="sx-arr" data-sxoff="-1" aria-label="${esc(t('sx_prev'))}"></button><span>${esc(periodLabel(v, p))}</span><button type="button" class="sx-arr nx" data-sxoff="1" aria-label="${esc(t('sx_next'))}" ${v.off >= 0 ? 'disabled' : ''}></button></div>
        <div class="sx-hero"><div class="sx-big"><b data-sxtotal="${p.total}">${esc(p.total ? dur(p.total) : '0 min')}</b>${vs ? `<p>${vs}</p>` : ''}${perDay ? `<p>${perDay}</p>` : ''}</div>${spark(v, list)}</div>
      </div>
      ${chart}
      <div class="sx-pair">${p.total ? dayHtml(src, v, sel) : ''}<div class="sx-side">${shareHtml(src, v, p)}${recs(src, p)}</div></div>`;
  }

  // Bars rise and the total counts up when a period is first shown (not when a day is picked)
  const shown = {};
  on('tab', () => { Object.keys(shown).forEach(k => delete shown[k]); });
  function arrive(el, src) {
    const v = view(src.key), sig = v.per + v.off;
    if (shown[src.key] === sig) return; shown[src.key] = sig;
    if (ML.reducedMotion && ML.reducedMotion()) return;
    el.classList.remove('sx-grow'); void el.offsetWidth; el.classList.add('sx-grow');
    clearTimeout(el._sxGrow); el._sxGrow = setTimeout(() => el.classList.remove('sx-grow'), 900);
    const n = el.querySelector('[data-sxtotal]'), to = n ? +n.dataset.sxtotal : 0;
    if (!to) return;
    const t0 = performance.now(), step = now => {
      if (!n.isConnected) return;
      const k = Math.min(1, (now - t0) / 650); n.textContent = dur(Math.max(1, Math.round(to * (1 - Math.pow(1 - k, 3)))));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function draw(el) {
    const src = el._sxSrc; if (!src) return;
    const focusBar = document.activeElement && el.contains(document.activeElement) && document.activeElement.dataset.sxday;
    el.innerHTML = html(src);
    if (focusBar) { const b = el.querySelector(`[data-sxday="${focusBar}"]`); if (b) b.focus(); }
    arrive(el, src);
  }
  function bind(el) {
    if (el._sxBound) return; el._sxBound = true;
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !el.contains(b) || b.disabled) return;
      const v = view(el._sxSrc.key);
      if (b.dataset.sxday) { v.sel = b.dataset.sxday; }
      else if (b.dataset.sxper) { if (v.per === b.dataset.sxper) return; v.per = b.dataset.sxper; v.off = 0; v.sel = null; }
      else if (b.dataset.sxby) { v.by = b.dataset.sxby; }
      else if (b.dataset.sxoff) { v.off = Math.min(0, v.off + Number(b.dataset.sxoff)); v.sel = null; }
      else return;
      draw(el);
    });
    el.addEventListener('keydown', e => { // arrows move the selected day (up and down by a week in the calendar)
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      const b = e.target.closest && e.target.closest('[data-sxday]'); if (!b || !step || (Math.abs(step) === 7 && !b.classList.contains('sx-cell'))) return;
      const all = [...el.querySelectorAll('[data-sxday]:not([disabled])')], i = all.indexOf(b), n = all[i + step];
      if (!n) return; e.preventDefault(); const d = n.dataset.sxday; view(el._sxSrc.key).sel = d; draw(el);
      const f = el.querySelector(`[data-sxday="${d}"]`); if (f) f.focus();
    });
  }

  ML.statsMount = (el, src) => { if (!el || !src) return; el._sxSrc = src; el.classList.add('sx'); el.classList.toggle('sx-mini', !src.own); bind(el); draw(el); mounted.add(el); };
  const mounted = new Set();
  const redrawAll = () => mounted.forEach(el => { if (!el.isConnected) { mounted.delete(el); return; } draw(el); });
  on('session', redrawAll); on('newday', redrawAll); on('lang', redrawAll);

  // My own sessions: everything comes from S.sessions, nothing leaves the device
  ML.statsOwn = () => ({
    key: 'me', own: true, energy: true,
    sessions: () => (S.sessions || []).filter(s => s.mins >= 1).map(s => ({ start: startOf(s), mins: s.mins, sub: s.subject, en: ML.moodKey ? ML.moodKey(s.mood) : s.mood, title: s.title, flow: ML.isFlow ? ML.isFlow(s) : false })),
    subject: id => (S.subjects || []).find(x => x.id === id),
  });
  ML.addStrings({ fr: { sx_flow_tag: 'Flow' }, en: { sx_flow_tag: 'Flow' } });
})();
