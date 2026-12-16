// CASA: read a flow from a Figma frame as text (read-only). Pass this text as use_figma's code; change only FRAME_ID.
// Returns { boxes, edges, unknownKinds, duplicateTags, lines }. Boxes with no arrow get "→ ?" so the checker flags them.
const FRAME_ID = 'SET_ME'; // the frame's node id, e.g. '5:127'
if (FRAME_ID === 'SET_ME') return { error: 'set FRAME_ID to the frame node id from the link' };
const root = await figma.getNodeByIdAsync(FRAME_ID);
if (!root) return { error: `no node ${FRAME_ID}` };
const KIND = { Condition: 'c', State: 's', Action: 'a' };
const boxes = root.findAll(n => n.type === 'INSTANCE' && /(casa|flow)\/box/i.test(n.name + ' ' + (n.mainComponent?.parent?.name || '')));
const info = boxes.map(b => {
  const p = Object.fromEntries(Object.entries(b.componentProperties || {}).map(([k, v]) => [k.split('#')[0], v.value]));
  const texts = b.findAll(n => n.type === 'TEXT' && n.visible).map(t => t.characters.trim());
  const type = Object.values(p).find(v => Object.hasOwn(KIND, v)) || texts.find(t => KIND[t]);
  const r = b.absoluteBoundingBox;
  return { id: b.id, kind: KIND[type] || '?', label: texts.filter(t => t !== type && !/^[CSA]\d+$/.test(t)).join(' ').replace(/\s+/g, ' '), x: r.x, y: r.y };
});
let edges = root.findAll(n => n.type === 'CONNECTOR').map(c => [c.connectorStart.endpointNodeId, c.connectorEnd.endpointNodeId]).filter(([a, b]) => a && b);
// vector arrows carry the tags in their names: "Arrow C1-C2", "Arrow S4-End"
const tagOf = {}, duplicateTags = [];
for (const b of boxes) { const t = b.findOne(n => n.type === 'TEXT' && /^[CSA]\d+$/.test(n.characters.trim()))?.characters.trim(); if (!t) continue; if (tagOf[t]) duplicateTags.push(t); else tagOf[t] = b.id; }
root.findAll(n => n.type === 'VECTOR' && /^Arrow \w+-\w+$/.test(n.name)).forEach(v => { const [a, b] = v.name.slice(6).split('-'); if (tagOf[a] && (tagOf[b] || /^end$/i.test(b))) edges.push([tagOf[a], tagOf[b] || 'end']); });
// order: walk from boxes nobody points to (top first), then from the leftmost box not yet reached
const inc = new Set(edges.map(e => e[1])), order = [], seen = new Set();
const visit = id => { if (seen.has(id)) return; seen.add(id); order.push(id); edges.filter(e => e[0] === id).forEach(e => visit(e[1])); };
info.filter(n => !inc.has(n.id)).sort((a, b) => a.y - b.y || a.x - b.x).forEach(n => visit(n.id));
info.sort((a, b) => a.x - b.x || a.y - b.y).forEach(n => visit(n.id));
const byId = Object.fromEntries(info.map(n => [n.id, n])), count = { c: 0, s: 0, a: 0, '?': 0 }, tag = {};
// keep the file's own tags (a text like "C1" in the box); number the rest per kind
const own = Object.fromEntries(Object.entries(tagOf).filter(([t, id]) => byId[id]).map(([t, id]) => [id, t]));
const used = new Set(Object.values(own));
for (const id of order) if (byId[id]) { if (own[id]) { tag[id] = own[id]; continue; } let t; do t = byId[id].kind.toUpperCase() + (++count[byId[id].kind]); while (used.has(t)); tag[id] = t; used.add(t); }
const lines = order.filter(id => byId[id]).map(id => { const n = byId[id];
  const to = edges.filter(e => e[0] === id).map(e => e[1] === 'end' ? 'end' : tag[e[1]] || `?${e[1]}`);
  return `${n.kind} | ${tag[id]} | ${n.label} | ${to.length ? '→ ' + to.join(' | ') : '→ ?'}`; });
return { boxes: info.length, edges: edges.length, unknownKinds: info.filter(n => n.kind === '?').length, duplicateTags, lines };
