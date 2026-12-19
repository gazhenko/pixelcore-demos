// Patches plan.json with what a brief entry cannot say: each shape's named ramp, body step and light props, and the
// planes' value ranges. node tools/fix-plan.mjs (after refkit plan --brief brief.json --out plan.json)
import fs from 'node:fs';
const brief = JSON.parse(fs.readFileSync('brief.json', 'utf8')), plan = JSON.parse(fs.readFileSync('plan.json', 'utf8'));
const by = new Map(brief.shapes.map((s) => [s.id, s]));
for (const s of plan.shapes) {
  const b = by.get(s.id);
  if (!b) continue;
  s.material = { ...(s.material || {}), ramp: b._ramp, body: b._body };
  if (b._mat) Object.assign(s.material, b._mat);
  if (b._form) Object.assign(s.form, b._form);
  if (b.gloss) s.material.light = { ...(s.material.light || {}), gloss: b.gloss, receive: 0.9 };
  delete s.tone;
}
const V = { fore: [3, 16], play: [6, 72], mid: [12, 55], far: [18, 45], sky: [10, 35] };
for (const p of plan.planes) if (V[p.name]) p.value = V[p.name];
fs.writeFileSync('plan.json', JSON.stringify(plan, null, 1));
console.log('fix-plan: ok', plan.shapes.length, 'shapes');
