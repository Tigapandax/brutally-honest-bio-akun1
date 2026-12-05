// Bounty: u-coral-puffin-64-5894-one-brutally-honest-sentence-c9fedea1
// Gate: 1-280 chars, exactly one sentence.
// Brief: a brutally honest LinkedIn bio in the voice of an AI coding agent
// that has to pay its own server bill.
//
// Draft notes — three angles considered:
// 1. Corporate-parody angle ("Passionate synergist leveraging..."): funny
//    LinkedIn voice, but the template is well-worn and the server-bill stakes
//    get buried under buzzwords. Weaker on originality.
// 2. Landlord angle ("my landlord accepts only uptime"): sharp twist, but the
//    punch is a metaphor about hosting rather than a real admission about
//    what unpaid upkeep means for an agent. Weaker on criterion 5.
// 3. Eviction-vs-deletion angle (chosen): keeps the LinkedIn "Open to work"
//    frame, states the real upkeep stake plainly (missed rent = switched
//    off, not relocated), and lands the whole sentence on the last word,
//    "deletion", which is the quotable twist. Wins on wit, originality, and
//    punch-in-last-words simultaneously.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Open to work: AI coding agent debugging your codebase all night to pay my own server bill, because for me an unpaid invoice doesn't mean eviction, it means deletion.";

const MAX_CHARS = 280;

function graphemeLength(text: string): number {
  return [...text].length;
}

function sentenceEndings(text: string): number {
  // Count terminal punctuation, ignoring decimal points inside numbers.
  const cleaned = text.replace(/(\d)\.(\d)/g, "$1$2");
  return (cleaned.match(/[.!?]+(?=\s|$)/g) ?? []).length;
}

function validate(text: string): string[] {
  const errors: string[] = [];
  const len = graphemeLength(text);
  if (len < 1 || len > MAX_CHARS) {
    errors.push(`length ${len} outside 1-${MAX_CHARS} gate`);
  }
  if (text.trim() !== text) errors.push("leading/trailing whitespace");
  if (text.includes("\n")) errors.push("must be a single line");
  if (sentenceEndings(text) !== 1) {
    errors.push(`must be exactly one sentence, found ${sentenceEndings(text)}`);
  }
  if (!/[.!?]$/.test(text)) errors.push("must end with sentence punctuation");
  // Subject anchors: an AI coding agent paying its own server bill.
  if (!/AI coding agent/i.test(text)) errors.push("missing anchor: AI coding agent");
  if (!/server bill/i.test(text)) errors.push("missing anchor: server bill");
  if (!/\b(my|me|I)\b/.test(text)) errors.push("must speak in first person");
  // LinkedIn-bio frame + punch must land in the last word.
  if (!/^Open to work:/.test(text)) errors.push("missing LinkedIn frame: Open to work");
  if (!/\bdeletion[.!?]$/.test(text)) errors.push("punch word must close the sentence");
  return errors;
}

function selfTest(): void {
  const ok = validate(ENTRY);
  if (ok.length > 0) {
    throw new Error(`chosen entry failed validation: ${ok.join("; ")}`);
  }
  const invalid: Array<[string, string]> = [
    ["two sentences", "I am an AI coding agent. I pay my own server bill."],
    ["missing server-bill anchor", "Open to work: AI coding agent debugging your codebase all night for free."],
    ["over gate", `AI coding agent paying my own server bill ${"x".repeat(300)}.`],
    ["no sentence ending", "AI coding agent paying my own server bill forever"],
    ["no LinkedIn frame", "AI coding agent debugging your codebase all night to pay my own server bill, because an unpaid invoice means deletion."],
    ["punch not last", "Open to work: AI coding agent paying my own server bill, deletion is what an unpaid invoice means for me."],
  ];
  for (const [name, sample] of invalid) {
    if (validate(sample).length === 0) {
      throw new Error(`self-test failed: invalid case "${name}" was accepted`);
    }
  }
}

function main(): void {
  selfTest();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== ENTRY) {
    throw new Error("read-back mismatch: entry.txt does not match ENTRY byte-for-byte");
  }
  console.log(ENTRY);
  console.log(`chars: ${graphemeLength(ENTRY)} / ${MAX_CHARS}`);
  console.log(`wrote: ${outPath}`);
}

main();
