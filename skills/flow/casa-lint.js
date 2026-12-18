#!/usr/bin/env node
// Checks a CASA flow written line by line against the CASA rules.
// Line format: kind | Tag | text | → T1 | T2      kind: c (condition), s (state), a (action); "end" closes a path.
// Usage: node casa-lint.js flow.txt   or pipe the lines in.
const fs = require('fs');
const USAGE = 'Usage: node casa-lint.js flow.txt  (or pipe the flow in)';
if (/^(-h|--help)$/.test(process.argv[2] || '')) { console.log(USAGE); process.exit(0); }
let src;
try { src = fs.readFileSync(process.argv[2] || 0, 'utf8'); }
catch (e) { console.log(`ERROR cannot read ${process.argv[2] || 'stdin'}\n${USAGE}`); process.exit(2); }
const out = []; const say = (lvl, msg) => out.push(`${lvl} ${msg}`);
const N = [], by = {};
src.split('\n').forEach((raw, i) => {
  const line = raw.trim();
  if (!line || line.startsWith('```')) return;
  const cells = line.split('|').map(s => s.trim());
  if (cells.length < 3 || !/^[csa]$/i.test(cells[0])) {
    if (line.includes('|')) say('WARN', `line ${i + 1} skipped, not a box: "${line.slice(0, 40)}" (no bullets or bold; kind must be c, s or a)`);
    return;
  }
  const [kind, tag, text, ...rest] = cells;
  // "then S3": a story step, one state the UI plays right after another (rule 1).
  const cellsTo = rest.join('|').replace(/→|->/g, '').split('|').map(s => s.trim()).filter(Boolean);
  const story = new Set(cellsTo.filter(t => /^then\s+\S/i.test(t)).map(t => t.replace(/^then\s+/i, '')));
  const to = cellsTo.map(t => t.replace(/^then\s+/i, '')).map(t => /^end$/i.test(t) ? 'end' : t);
  if (rest.length && !/^(→|->)/.test(rest[0])) say('WARN', `${tag}: no "→" before its next boxes; is there a "|" inside its text?`);
  if (by[tag]) { say('ERROR', `duplicate tag ${tag}`); return; }
  const n = { kind: kind.toLowerCase(), tag, text, to, story };
  N.push(n); by[tag] = n;
});
if (!N.length) say('ERROR', 'no boxes found; write one box per line: kind | Tag | text | → next');
const kindOf = t => t === 'end' ? 'end' : by[t] && by[t].kind;
const parents = t => N.filter(n => n.to.includes(t));
const dangling = new Set();
for (const n of N) {
  if (!n.to.length) say('ERROR', `${n.tag} has no next step; write "→ end" if the flow stops here`);
  for (const t of n.to) {
    if (t !== 'end' && !by[t]) { say('ERROR', `${n.tag} → ${t}: no box ${t}`); dangling.add(n.tag); continue; }
    const k = kindOf(t);
    if (n.story.has(t)) {
      if (n.kind !== 's' || k !== 's') say('ERROR', `${n.tag} → then ${t}: "then" joins two states only, a story step the UI plays one after another (rule 1)`);
      else if (n.to.length > 1) say('ERROR', `${n.tag} → then ${t}: a story step leads to one next state; put other branches after it (rule 1)`);
    } else if (n.kind === 's' && k === 's') say('ERROR', `${n.tag} → ${t}: two states connect directly (rule 1); put an action or a condition between them, or write "→ then ${t}" if the UI plays them one after another as a story`);
    if (n.kind === 'a' && k === 'a' && !n.story.has(t)) say('ERROR', `${n.tag} → ${t}: two actions connect directly (rule 1)`);
  }
  if (n.kind === 'a') {
    const next = n.to.filter(t => t !== 'end');
    if (n.to.length > 1 && next.some(t => kindOf(t) !== 'c')) say('ERROR', `${n.tag}: an action leads to one next step unless conditions decide (rule 2); its branches must all be conditions`);
  }
  if (n.kind === 's' && n.to.length > 1) {
    const k = new Set(n.to.map(kindOf));
    if (k.has('a') && k.has('c')) say('WARN', `${n.tag}: offers actions and conditions at once; check who decides each branch (rule 3)`);
  }
  if (n.kind === 's' && n.to.length > 1 && n.to.every(t => kindOf(t) === 'c')) {
    const labels = n.to.map(t => by[t].text.toLowerCase());
    if (!labels.some(l => /else|otherwise|\bnot\b|\b\w+n['’]t\b|cannot|değil|m[ae]zs[ae]|mad[ıi]|med[ıi]|short of|fail|\bno\b/.test(l))) say('WARN', `${n.tag}: the system branches here; check the conditions cover every case (an "otherwise" branch)`);
  }
}
// Starts: boxes nobody points to; then, for a flow that loops back to its own entry, the first unreached condition.
const starts = N.filter(n => !parents(n.tag).length);
const seen = new Set(), walk = t => { if (t === 'end' || seen.has(t) || !by[t]) return; seen.add(t); by[t].to.forEach(walk); };
starts.forEach(s => walk(s.tag));
for (let n; (n = N.find(m => !seen.has(m.tag) && m.kind === 'c'));) { starts.push(n); walk(n.tag); }
for (const s of starts) if (s.kind !== 'c') say('WARN', `${s.tag} starts a flow but is a ${s.kind === 's' ? 'state' : 'action'}; flows start with a condition (rule 4)`);
for (const n of N) if (!seen.has(n.tag)) say('WARN', `${n.tag} cannot be reached from any start`);
// A path is closed when it reaches "end" or returns to a start. Boxes with a dangling target are already reported.
const isStart = new Set(starts.map(s => s.tag)), canEnd = new Set(); let grew = true;
while (grew) { grew = false; for (const n of N) if (!canEnd.has(n.tag) && n.to.some(t => t === 'end' || isStart.has(t) || canEnd.has(t))) { canEnd.add(n.tag); grew = true; } }
if (!dangling.size) for (const n of N) if (!canEnd.has(n.tag) && n.to.length) say('WARN', `${n.tag} never reaches "end" or a start again (a loop with no way out?)`);
console.log(out.length ? out.join('\n') : 'OK');
console.log(`${N.length} boxes: ${N.filter(n => n.kind === 'c').length} conditions, ${N.filter(n => n.kind === 's').length} states, ${N.filter(n => n.kind === 'a').length} actions; ${starts.length} start(s)`);
process.exitCode = out.some(l => l.startsWith('ERROR')) ? 1 : 0;
