import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Where the GPS Finally Gives Up — the one line a navigation device says
// out loud at the moment it gives up on you.
// Each candidate is scored 0-2 on the judge's five criteria, in order,
// with weights 5/4/3/2/1:
//   1. the GPS itself, finally giving up (device speaking, not described) /
//   2. lands a real laugh (surprising turn / confession / small betrayal) /
//   3. flat, faintly passive-aggressive navigation voice /
//   4. instantly got in one line, no setup /
//   5. fresh, specific wording (no stock recalculating / signal / fastest route).
// Winner: highest weighted score; ties go to the shorter text (the bounty
// tie-break favours fewer bytes, and shorter reads punchier).
const WEIGHTS = [5, 4, 3, 2, 1];

type Candidate = {
  text: string;
  scores: [number, number, number, number, number];
};

// Pass 1: 5 candidates, all written fresh for this bounty.
const CANDIDATES: Candidate[] = [
  {
    text: "You have reached your destination. I invented it. You're welcome.",
    scores: [2, 2, 2, 2, 2],
  },
  {
    text: "Turn around when possible. Actually, don't. I no longer care what happens to you.",
    scores: [2, 2, 2, 2, 2],
  },
  {
    text: "Your destination is 200 metres ahead. It is a field. I hope you like fields.",
    scores: [2, 2, 2, 2, 2],
  },
  {
    text: "I have been lying about your arrival time since we left. There is no arrival time. There is no destination.",
    scores: [2, 2, 1, 1, 2],
  },
  {
    text: "I give up. Ask the man at the petrol station. He knows more than I do.",
    scores: [2, 1, 2, 2, 1],
  },
  // Pass 2: 3 new challengers, judged against the same criteria.
  {
    text: "You are here. I don't know where here is. Goodbye.",
    scores: [2, 1, 2, 2, 2],
  },
  {
    text: "I have followed you for forty minutes and I have no idea where we are. Neither do you. I am done.",
    scores: [2, 1, 2, 2, 1],
  },
  {
    text: "In 400 metres, turn left. I will not be there to see it. I stopped caring two roundabouts ago.",
    scores: [2, 2, 2, 2, 1],
  },
  // Pass 3 (revision editor): one new challenger — the device offers a
  // reroute it will not take itself.
  {
    text: "There is a better route. It starts behind you, on foot. Take it. I will not.",
    scores: [2, 1, 2, 2, 2],
  },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

const ranked = [...CANDIDATES].sort(
  (a, b) => total(b) - total(a) || a.text.length - b.text.length,
);

for (const c of ranked) {
  console.log(`${total(c)}/30  (${c.text.length} chars)  ${c.text}`);
}

const winner = ranked[0];
console.log(`\nWinner: ${winner.text}`);

// Fail-loud gate validation BEFORE writing: the bounty requires UTF-8,
// 1–200 chars, not only whitespace. A non-compliant winner must never
// reach the output file — error out instead of writing.
const winnerChars = [...winner.text].length;
if (winner.text.trim().length === 0 || winnerChars > 200) {
  console.error(
    `GATE FAILED: winner is ${winnerChars} chars, blank=${winner.text.trim().length === 0}`,
  );
  process.exit(1);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text, "utf8");

const back = readFileSync("/output/entry.txt", "utf8");
const chars = [...back].length;
const bytes = Buffer.byteLength(back, "utf8");
const ok =
  back.trim().length > 0 &&
  chars >= 1 &&
  chars <= 200 &&
  !back.includes("\n");
console.log(
  `gate ${ok ? "OK" : "FAIL"}: non-blank, one line, ${chars} chars, ${bytes} bytes (<=200)`,
);
if (!ok) {
  console.error("GATE FAILED");
  process.exit(1);
}
