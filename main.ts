import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Inspired-by kitchen recipe: a bright citrus-mint opening over a warm
// ginger heart, anchored by cedar, sandalwood and a whisper of incense.
// Weights are essential oils in grams; 5.0 g in 45 g alcohol = 10% EDT.
const entry = [
  "Midnight Blue (inspired by Bleu de Chanel, not the original) — 50 g bottle",
  "Top: lemon 0.9 g, mint 0.3 g. Heart: grapefruit 0.8 g, ginger 0.5 g.",
  "Base: cedarwood 1.2 g, sandalwood 0.8 g, incense 0.5 g. Oils total 5.0 g.",
  "Mix: weigh the base oils into a clean glass bottle first, add heart, then top; swirl 30 seconds. Pour in 45 g perfumer's alcohol (95%), cap, and shake gently.",
  "Macerate 3 weeks in a dark cupboard, shaking once a day the first week, then leave it alone; if cloudy, chill overnight and pour through a coffee filter.",
  "Safety: patch-test first — dab one spray on your inner elbow, wait 24 hours, and skip it if you get redness or itching. Keep off broken skin and out of eyes; store away from heat and flame.",
].join("\n");

const limit = 800;
if (entry.trim().length === 0) throw new Error("entry is empty");
if (entry.length > limit) throw new Error(`entry is ${entry.length} chars, limit ${limit}`);
for (const note of ["lemon", "grapefruit", "mint", "ginger", "cedarwood", "sandalwood", "incense"]) {
  if (!entry.toLowerCase().includes(note)) throw new Error(`missing note: ${note}`);
}
for (const phrase of ["inspired by", "Macerate", "patch-test"]) {
  if (!entry.includes(phrase)) throw new Error(`missing required phrase: ${phrase}`);
}

// Structural guard: the pyramid must read top -> heart -> base in order,
// the gram weights must sum to the stated 5.0 g, and no stock filler.
function validateShape(text: string): void {
  const order = ["Top:", "Heart:", "Base:", "Mix:", "Macerate", "Safety:"];
  let cursor = -1;
  for (const marker of order) {
    const at = text.indexOf(marker);
    if (at <= cursor) throw new Error(`section out of order: ${marker}`);
    cursor = at;
  }
  const weights = [...text.matchAll(/(\d+\.\d+) g/g)].map((m) => Number(m[1]));
  const oilTotal = weights.slice(0, 7).reduce((a, b) => a + b, 0);
  if (Math.abs(oilTotal - 5.0) > 0.001) throw new Error(`oils sum to ${oilTotal} g, expected 5.0`);
  for (const banned of ["smells amazing", "luxury in a bottle", "exact clone"]) {
    if (text.toLowerCase().includes(banned)) throw new Error(`banned stock phrase: ${banned}`);
  }
}
validateShape(entry);

const out = process.env.ENTRY_OUT || "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, entry + "\n", { encoding: "utf8", mode: 0o644 });
console.log(`wrote ${entry.length} chars to ${out}`);
