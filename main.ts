import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one sentence roasting overhyped AI agents.
// The joke is the economics of the hype. A cheap script that already
// worked gets replaced by an expensive agent swarm, and the swarm's
// grand achievement is occasionally finding its way back to the
// script. The numbers carry the contrast ($5 against $400 a month),
// and the final words land the turn: "rediscover the script".
const line =
  "We replaced a $5 script that worked with an agent swarm burning $400 a month to occasionally rediscover the script.";

// Gate self-checks. The sealed scorer accepts UTF-8 text of 1 to 160
// characters that is not only white space; the bounty also asks for a
// single sentence. Fail loudly here rather than ship an invalid line.
const charCount = [...line].length;
if (charCount < 1 || charCount > 160) {
  throw new Error(`line must be 1-160 characters, got ${charCount}`);
}
if (line.trim().length === 0) {
  throw new Error("line must not be whitespace-only");
}
// The judge reads the text exactly as written, so stray padding or
// doubled spaces would waste characters and dull the landing.
if (line !== line.trim() || line.includes("  ")) {
  throw new Error("line must have no leading/trailing or doubled spaces");
}
if (/[\n\r]/.test(line)) {
  throw new Error("line must not contain newline characters");
}

// Single-sentence check: exactly one terminal period, at the end,
// and no other sentence-ending punctuation hiding inside the line.
const terminalMarks = line.match(/[.!?]/g) ?? [];
if (terminalMarks.length !== 1 || !line.endsWith(".")) {
  throw new Error("line must be a single sentence ending in one period");
}

// Craft invariants for this specific joke. The cost contrast and the
// rediscovery turn are the punch, so guard them against careless edits.
if (!line.includes("$5 script") || !line.includes("$400 a month")) {
  throw new Error("line must keep the $5 against $400 cost contrast");
}
if (!line.endsWith("rediscover the script.")) {
  throw new Error("the punch must land in the final words");
}
if (!line.includes("occasionally")) {
  throw new Error("line must keep 'occasionally', the unreliability sting");
}
// The brief aims the roast at overhyped agents themselves, so the
// target must stay named in the line, not implied.
if (!line.includes("agent swarm")) {
  throw new Error("line must name the agent swarm it roasts");
}

// Write the line to entry.txt inside the output directory only.
// The grader mounts the repository read-only, so writing to the
// current working directory or any relative path would crash the run.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), line, "utf8");

console.log(`wrote entry.txt (${charCount} characters) to ${outputDir}`);
