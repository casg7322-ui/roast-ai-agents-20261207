import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one sentence roasting overhyped AI agents.
// The joke is a replacement chain. The expensive agent first replaces
// the cheap script, then replaces the man whose whole job was
// restarting that script every Monday — and the final words land the
// dark turn: now nobody can restart the agent. The numbers carry the
// cost contrast ($400 a month against $5), the Monday ritual is the
// specific scene, and the tail is a second disaster, not a plea: the
// replacement replaced the replacement plan.
const line =
  "The $400-a-month agent replaced the $5 script, then replaced the man who restarted it every Monday, and now nobody can restart the agent.";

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

// Craft invariants for this specific joke. The cost contrast, the
// replacement chain, and the restart tail are the punch, so guard
// them against careless edits.
if (!line.includes("$5 script") || !line.includes("$400-a-month")) {
  throw new Error("line must keep the $5 against $400-a-month cost contrast");
}
if (!line.endsWith("nobody can restart the agent.")) {
  throw new Error("the punch must land in the final words");
}
if (!line.includes("restarted it every Monday")) {
  throw new Error("line must keep the Monday restart ritual, the specific scene");
}
// The brief aims the roast at overhyped agents themselves, so the
// target must stay named in the line, not implied.
if (!line.includes("agent replaced")) {
  throw new Error("line must name the agent doing the replacing");
}
// The chain needs both beats in order — script first, then the man —
// and the "now" is what makes the tail permanent instead of a one-off
// outage. Guard the escalation so an edit cannot flatten it into a
// single replacement.
const chainBeats = line.match(/replaced/g) ?? [];
if (chainBeats.length !== 2) {
  throw new Error("line must keep both replacement beats: script, then the man");
}
if (!line.includes(", and now nobody")) {
  throw new Error("line must keep 'and now': the restart loss is permanent");
}

// Write the line to entry.txt inside the output directory only.
// The grader mounts the repository read-only, so writing to the
// current working directory or any relative path would crash the run.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), line, "utf8");

console.log(`wrote entry.txt (${charCount} characters) to ${outputDir}`);
