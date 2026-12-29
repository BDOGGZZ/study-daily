/* Decks, review schedule, homework and settings. Nothing leaves this device. */
(() => {
const KEY = "study-daily-v1", obj = x => x && typeof x === "object" && !Array.isArray(x) ? x : {}, arr = x => Array.isArray(x) ? x : [], num = (n, m = 1e6) => Number.isFinite(+n) ? Math.min(m, Math.max(0, +n)) : 0, str = (s, n) => String(s ?? "").slice(0, n), DATE = /^\d{4}-\d\d-\d\d$/, pad = n => String(n).padStart(2, "0");
const key = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()), date = k => new Date(k + "T12:00:00"), plus = (k, n) => { const d = date(k); d.setDate(d.getDate() + n); return key(d) }, uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
window.SUBJ = { Math: "#2F55D4", English: "#C2356B", Science: "#1E7F4F", History: "#B35408", Spanish: "#8A3FC0", Other: "#4C5A6B" };
const sub = s => SUBJ[s] ? s : "Other";
const clean = x => { x = obj(x); const s = obj(x.set), t = obj(x.timer), log = {}, sr = {};
  const decks = arr(x.decks).slice(0, 200).map(obj).filter(d => d.id).map(d => ({ id: str(d.id, 16), n: str(d.n, 60) || "Deck", s: sub(d.s), c: arr(d.c).slice(0, 1000).filter(c => Array.isArray(c) && c[1] && c[2]).map(c => [str(c[0], 16), str(c[1], 400), str(c[2], 600)]) })), ids = new Set(decks.flatMap(d => d.c.map(c => c[0])));
  for (const [k, v] of Object.entries(obj(x.sr))) if (ids.has(k)) sr[k] = { i: num(obj(v).i, 3650), e: Math.min(3, Math.max(1.3, +obj(v).e || 2.3)), d: DATE.test(obj(v).d) ? v.d : key(new Date()), n: num(obj(v).n), a: DATE.test(obj(v).a) ? v.a : "" };
  for (const [k, v] of Object.entries(obj(x.log))) if (DATE.test(k)) log[k] = { c: num(obj(v).c), r: num(obj(v).r), m: num(obj(v).m, 1440), s: Object.fromEntries(Object.entries(obj(obj(v).s)).filter(([a]) => SUBJ[a]).map(([a, b]) => [a, num(b, 1440)])) };
  const best = {}; for (const [k, v] of Object.entries(obj(x.best)).slice(0, 300)) { const m = num(obj(v).m, 36e5), q = num(obj(v).s, 999); if (m || q) best[str(k, 20)] = { ...(m ? { m } : {}), ...(q ? { s: q } : {}) } }
  const KD = ["Homework", "Quiz", "Test", "Project", "Other"], time = /^([01]\d|2[0-3]):[0-5]\d$/;
  const cls = arr(x.cls).slice(0, 20).map(obj).filter(c => c.id && c.n).map(c => ({ id: str(c.id, 16), n: str(c.n, 40), s: sub(c.s), days: /^[01]{7}$/.test(c.days) ? c.days : "0111110", at: time.test(c.at) ? c.at : "08:00", room: str(c.room, 12), t: str(c.t, 40), b: [0, .5, 1].includes(c.b) ? c.b : 0, p: num(c.p, 120), g: arr(c.g).slice(0, 400).map(obj).filter(g => num(g.o)).map(g => ({ n: str(g.n, 40), k: KD.includes(g.k) ? g.k : "Other", s: num(g.s), o: num(g.o) })), w: Object.fromEntries(KD.filter(k => num(obj(c.w)[k], 100)).map(k => [k, num(c.w[k], 100)])) }));
  const notes = arr(x.notes).slice(0, 500).map(obj).filter(n => n.id).map(n => ({ id: str(n.id, 16), n: str(n.n, 80), s: sub(n.s), t: str(n.t, 20000), at: num(n.at, 9e15) })), w = obj(x.sw);
  return { best, cls, notes, sw: w.t > 0 ? { s: sub(w.s), t: num(w.t, 9e15) } : null, decks, sr, log, hi: x.hi === true, tasks: arr(x.tasks).slice(-600).map(obj).filter(t => t.id && t.n && DATE.test(t.d)).map(t => ({ id: str(t.id, 16), n: str(t.n, 80), s: sub(t.s), k: ["homework", "test", "project"].includes(t.k) ? t.k : "homework", d: t.d, ok: t.ok ? 1 : 0, deck: decks.some(d => d.id === t.deck) ? t.deck : "" })),
    timer: t.end > 0 ? { s: sub(t.s), start: num(t.start, 9e15), end: num(t.end, 9e15), min: num(t.min, 240), brk: !!t.brk, left: num(t.left, 9e15) } : null,
    set: { fresh: [5, 10, 20].includes(s.fresh) ? s.fresh : 10, len: [15, 25, 45, 60].includes(s.len) ? s.len : 25, brk: [5, 10, 15].includes(s.brk) ? s.brk : 5, goal: [15, 30, 60, 90].includes(s.goal) ? s.goal : 30, subj: SUBJ[s.subj] ? s.subj : "Math", sound: s.sound !== false, type: s.type === true, remind: s.remind === true, at: /^([01]\d|2[0-3]):[0-5]\d$/.test(s.at) ? s.at : "17:00", days: /^[01]{7}$/.test(s.days) ? s.days : "1111100" } } };
const S = window.Store = { D: clean(null), clean, key, date, plus, uid, today: () => key(new Date()),
  load() { try { this.D = clean(JSON.parse(localStorage.getItem(KEY) || "null")) } catch (e) {} }, save() { try { localStorage.setItem(KEY, JSON.stringify(this.D)) } catch (e) {} },
  rec(k = this.today()) { return this.D.log[k] ||= { c: 0, r: 0, m: 0, s: {} } },
  deck(id) { return this.D.decks.find(d => d.id === id) }, all: () => S.D.decks.flatMap(d => d.c),
  /* cards that are ready: reviews first, then a few new ones each day */
  due(d) { const t = this.today(), cs = d ? d.c : this.all(), rev = cs.filter(c => this.D.sr[c[0]] && this.D.sr[c[0]].d <= t).sort((a, b) => this.D.sr[a[0]].d < this.D.sr[b[0]].d ? -1 : 1), room = Math.max(0, this.D.set.fresh - Object.values(this.D.sr).filter(v => v.a === t).length); if (d) return [...rev, ...cs.filter(c => !this.D.sr[c[0]]).slice(0, room)];
    /* new cards come from every deck in turn, and decks with a test in the next week go first */
    const wk = plus(t, 7), hot = new Set(this.D.tasks.filter(x => !x.ok && x.deck && x.d >= t && x.d <= wk).map(x => x.deck)), q = this.D.decks.map(k => ({ h: hot.has(k.id), l: k.c.filter(c => !this.D.sr[c[0]]) })), out = []; for (const h of [true, false]) { const g = q.filter(x => x.h === h); for (let i = 0; out.length < room && g.some(x => x.l[i]); i++) for (const x of g) if (x.l[i] && out.length < room) out.push(x.l[i]) } return [...rev, ...out] },
  /* how a grade changes a card: 0 again, 1 hard, 2 good, 3 easy */
  next(id, g) { const o = this.D.sr[id] || { i: 0, e: 2.3, n: 0 }, e = Math.min(3, Math.max(1.3, o.e + [-.2, -.1, 0, .1][g])); let i = g === 0 ? 0 : !o.i ? [0, 1, 1, 3][g] : Math.max(o.i + 1, Math.round(o.i * [0, 1.2, o.e, o.e * 1.35][g])); return { i: Math.min(365, i), e } },
  grade(id, g) { const t = this.today(), o = this.D.sr[id], x = this.next(id, g); this.D.sr[id] = { i: x.i, e: x.e, d: plus(t, x.i), n: (o?.n || 0) + 1, a: o ? o.a : t }; const r = this.rec(); r.c++; if (g) r.r++; this.save() },
  known(d) { return d.c.filter(c => (this.D.sr[c[0]]?.i || 0) >= 7).length },
  focus(min, s) { const r = this.rec(); r.m += min; r.s[s] = (r.s[s] || 0) + min; this.save() },
  on(k) { const r = this.D.log[k]; return !!r && (r.c >= 5 || r.m >= 10) },
  streak() { const t = this.today(); let i = this.on(t) ? 0 : 1, n = 0; while (this.on(plus(t, -i))) { n++; i++ } return n },
  open() { return this.D.tasks.filter(t => !t.ok).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0) } };
/* lines of text become cards. Tabs win, then |, then a dash, colon or equals sign with spaces */
window.parseCards = t => String(t).split(/\r?\n/).map(l => { l = l.trim(); for (const r of [/\t+/, /\s*\|\s*/, /\s+[-–—=]\s+/, /\s*:\s+/, /\s*;\s*/, /,\s+/]) { const m = l.match(r); if (m && m.index > 0) { const a = l.slice(0, m.index).trim(), b = l.slice(m.index + m[0].length).trim(); if (a && b) return [a, b] } } return null }).filter(Boolean);
S.load();
})();
