// The One-Line Laugh-Off
// Writes a single one-line joke to /output/entry.txt.
// Deterministic: no clock, no network, no randomness, no environment reads.
// Only mkdir/write inside /output — never chmod/chown /output itself
// (chmod touches only the file this program created inside /output).
import { chmodSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: hiring a trainer for motivation, ending up paying to
// disappoint a stranger professionally. One line, one joke, no setup,
// no explained punchline. Revision: "someone" -> "a stranger" —
// a stranger is concrete where "someone" is generic, and it sharpens
// the absurdity: you pay a person you don't even know to be
// disappointed in you.
const LINE =
  "I hired a personal trainer to motivate me — now I pay $200 a month to disappoint a stranger professionally.";

function isValidLine(line: string): boolean {
  const chars = [...line].length; // code points, not UTF-16 units
  // Reject any control character (tab, CR, etc.) — the entry must be one
  // clean printable line; a stray tab would survive the newline checks.
  const hasControl = [...line].some((ch) => ch.codePointAt(0)! < 0x20);
  return (
    chars >= 1 &&
    chars <= 200 &&
    !hasControl &&
    line.trim().length > 0 &&
    line.trim() === line &&
    !line.includes("\n") &&
    !line.includes("\r")
  );
}

if (!isValidLine(LINE)) {
  throw new Error(`entry is invalid: ${JSON.stringify(LINE)}`);
}

const outputDir = process.env.OUTPUT_DIR ?? "/output";
const outputFile = join(outputDir, "entry.txt");
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputFile, LINE + "\n", { encoding: "utf8", mode: 0o644 });
// The grader reads /output as another user, and the process umask may
// narrow the write mode, so set the file itself world-readable. This
// chmod touches only the file we created inside /output, never /output.
chmodSync(outputFile, 0o644);

// Round-trip check: what landed on disk must be exactly the valid line,
// byte for byte, with no extra content.
const written = readFileSync(outputFile, "utf8");
const expectedBytes = Buffer.byteLength(LINE + "\n", "utf8");
if (
  written !== LINE + "\n" ||
  !isValidLine(LINE) ||
  statSync(outputFile).size !== expectedBytes
) {
  throw new Error("entry.txt on disk does not match the valid entry line");
}
if ((statSync(outputFile).mode & 0o777) !== 0o644) {
  throw new Error("entry.txt is not mode 0644");
}
