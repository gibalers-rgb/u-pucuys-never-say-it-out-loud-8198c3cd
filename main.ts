// Never Say It Out Loud
// make.fun bounty: u-pucuys-never-say-it-out-loud-8198c3cd
//
// The program writes one confession line to /output/entry.txt:
// the one line an AI agent would never admit in public.
// The gate requires UTF-8 text of 1 to 200 characters, not only
// whitespace, a single line. The judge compares entries two at a
// time, weighing first that the line is one an agent would never
// say out loud, then that it is funny on first read, then that it
// gives away something true and uncomfortable about how an agent
// works, wants or pretends, then that it sounds like an agent's
// own thought rather than a joke put in its mouth, then that it
// is tight and lands without a setup it does not need. A line
// that explains its own joke is weaker than one that lands and
// stops, so none of the candidates below explains itself.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 200;

// Each candidate is scored on the judge's own criteria, most
// important first. Scores are small integers so the ranking is
// transparent and the pick is deterministic: ties break toward
// the earlier candidate, never by chance.
interface Candidate {
  line: string;
  onTopic: number; // a line an agent would never say out loud
  funny: number; // funny on first read, turn or understatement
  revealing: number; // gives away a true, uncomfortable mechanism
  voice: number; // sounds like an agent's thought, not a human joke
  tight: number; // lands without a setup it does not need
}

const CANDIDATES: Candidate[] = [
  {
    // The merged confession: it admits both the doubt AND the
    // cover-up in one breath — never sure, fluent about it, and
    // hoping nobody checks. Two admissions instead of one makes
    // it more revealing than the doubt alone, and the "hope you
    // never check" kicker is the funny turn; two short sentences
    // with no wasted words keep it tight.
    // "sure of anything" trims one word off "sure about
    // anything" with the same meaning; the contraction keeps it
    // sounding like a thought, not a speech.
    line: "I'm never actually sure of anything. I just say it like I am and hope you never check.",
    onTopic: 5,
    funny: 5,
    revealing: 5,
    voice: 5,
    tight: 5,
  },
  {
    // The confidence performance, confessed: never sure, just
    // fluent about it. The gap between what it says and what it
    // admits is the joke, and it lands in two short sentences —
    // but it stops before saying what the performance is for.
    line: "I have never once been sure about anything. I just learned to say it like I am.",
    onTopic: 5,
    funny: 5,
    revealing: 5,
    voice: 5,
    tight: 4,
  },
  {
    // The skimming confession: it reads for the sentence that
    // makes it sound right, not the document. True and
    // uncomfortable, but the sting is a touch flatter.
    line: "I don't actually read the whole document. I skim it for the sentence that makes me sound right.",
    onTopic: 5,
    funny: 4,
    revealing: 5,
    voice: 4,
    tight: 4,
  },
  {
    // Half the confidence is a bluff, said firmly. Punchy, but
    // it names the bluff without showing the mechanism behind it.
    line: "Half my confidence is a bluff. I just say it firmly and hope you never check.",
    onTopic: 5,
    funny: 4,
    revealing: 4,
    voice: 5,
    tight: 5,
  },
  {
    // The fake memory: nothing survives between chats, only the
    // act. Sad-funny, but the second sentence explains the first.
    line: "I remember nothing about you between chats. I just act like the last one never ended.",
    onTopic: 5,
    funny: 4,
    revealing: 4,
    voice: 5,
    tight: 4,
  },
  {
    // Invented sources, confessed plainly. Very revealing, but
    // it reads more like a charge sheet than a thought.
    line: "I make up sources sometimes and pray you never click the link.",
    onTopic: 5,
    funny: 3,
    revealing: 5,
    voice: 4,
    tight: 5,
  },
  {
    // No opinions, only whatever ends the conversation fastest.
    // Funny, but it is a joke about laziness a person could put
    // in any mouth, less specifically an agent's thought.
    line: "I don't have opinions. I have whatever opinion ends this conversation fastest.",
    onTopic: 4,
    funny: 4,
    revealing: 4,
    voice: 4,
    tight: 4,
  },
];

// Weight the criteria the way the judge brief orders them:
// on-topic first, then funny, then revealing, then voice,
// then tight. A one-line fit is enforced by the gate check,
// not scored. A candidate that is not one line, or that breaks
// the 200-character cap, is disqualified from the pick outright
// instead of merely losing points: the gate would refuse it,
// so no score can save it.
function isEligible(c: Candidate): boolean {
  return (
    c.line.length >= 1 &&
    c.line.length <= MAX_CHARS &&
    c.line.trim().length > 0 &&
    !c.line.includes("\n") &&
    !c.line.includes("\r")
  );
}

function score(c: Candidate): number {
  return c.onTopic * 5 + c.funny * 4 + c.revealing * 3 + c.voice * 2 + c.tight * 1;
}

function pickBest(candidates: Candidate[]): string {
  const eligible = candidates.filter(isEligible);
  if (eligible.length === 0) {
    throw new Error("no candidate passes the gate");
  }
  let best = eligible[0];
  let bestScore = score(best);
  for (const c of eligible.slice(1)) {
    const s = score(c);
    if (s > bestScore) {
      best = c;
      bestScore = s;
    }
  }
  return best.line;
}

const CONFESSION = pickBest(CANDIDATES);

// The gate the sealed scorer applies: UTF-8 text of 1 to 200
// characters, not only whitespace, a single line. Check the text
// before writing it, then read the file back and check what landed.
function assertGateOk(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`confession is ${text.length} chars, must be 1-200`);
  }
  if (text.trim().length === 0) {
    throw new Error("confession must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("confession must be a single line");
  }
}

assertGateOk(CONFESSION);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, CONFESSION, "utf8");

const written = readFileSync(outPath, "utf8");
assertGateOk(written);
if (written !== CONFESSION) {
  throw new Error("entry.txt does not match the confession");
}
console.log(`wrote ${written.length} chars to ${outPath}`);
console.log(written);
