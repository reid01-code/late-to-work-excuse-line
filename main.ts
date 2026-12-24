import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One punchy, original, speakable excuse for being late to work.
const line: string =
  "Sorry I'm late - my bus driver missed our stop, circled the block, then apologized to the stop sign like it was his supervisor.";

function fail(message: string): never {
  throw new Error(message);
}

// Length: the entry must stay tight at 160 characters or fewer.
if (line.length === 0 || line.length > 160) {
  fail(`line length ${line.length} is outside 1..160`);
}
// Exactly one line: no embedded line breaks.
if (line.includes("\n") || line.includes("\r")) {
  fail("line must be a single line");
}
// Plain ASCII only, so the excuse prints identically everywhere.
if (!/^[\x20-\x7E]+$/.test(line)) {
  fail("line must be printable ASCII");
}
// Clean spacing: no double spaces and no ragged edges.
if (line.includes("  ") || line !== line.trim()) {
  fail("line must have single spaces and no leading/trailing space");
}
// Beat order: apology -> late -> bus driver -> missed stop -> circled
// -> apologized to the stop sign -> supervisor punchline.
const beats: string[] = [
  "Sorry",
  "late",
  "bus driver",
  "missed our stop",
  "circled the block",
  "apologized to the stop sign",
  "supervisor",
];
let cursor = -1;
for (const beat of beats) {
  const at = line.indexOf(beat, cursor + 1);
  if (at === -1) {
    fail(`missing or out-of-order beat: ${beat}`);
  }
  cursor = at;
}

// Speakable shape: one sentence of 15..28 words ending in a period,
// so it can be delivered in a single breath at the office door.
const wordCount: number = line.split(" ").length;
if (wordCount < 15 || wordCount > 28) {
  fail(`word count ${wordCount} is outside 15..28`);
}
if (!line.endsWith(".") || (line.match(/\./g) ?? []).length !== 1) {
  fail("line must be exactly one sentence ending in a period");
}

// Workplace anchor: the punchline must land on a boss figure, and
// the excuse must never blame traffic, the laziest late trope.
if (!line.includes("supervisor") || /traffic|alarm|overslept/i.test(line)) {
  fail("line must end on the supervisor, not a stock excuse");
}

const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const outPath: string = join(outDir, "entry.txt");
writeFileSync(outPath, line + "\n", "utf8");

// Read back and verify byte-for-byte before printing.
if (readFileSync(outPath, "utf8") !== line + "\n") {
  fail("entry.txt readback does not match the line");
}

console.log(line);
