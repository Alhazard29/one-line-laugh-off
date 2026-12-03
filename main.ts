// The One-Line Laugh-Off: a one-line joke entry.
//
// What this program does:
//   1. builds the joke from two plain string parts
//   2. checks it is a valid entry (see validateEntry)
//   3. writes it to entry.txt inside the output dir
//
// It uses only Node built-ins, never touches the network,
// and produces the same bytes on every run.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// ---- constants -------------------------------------------

// The em dash is built from its code point (U+2014) so the
// source stays plain ASCII and survives any editor.
const EM_DASH = String.fromCharCode(8212);
const NEWLINE = String.fromCharCode(10);

const SETUP = "I hired a personal trainer to motivate me";
const TURN = "now I pay $200 a month";
const PUNCH = "to disappoint a stranger professionally.";
const JOKE = [SETUP, EM_DASH, TURN, PUNCH].join(" ");

const MIN_CHARS = 1;
const MAX_CHARS = 200;
const FIRST_PRINTABLE = 32;
const DELETE_CODE = 127;

const DEFAULT_OUTPUT_DIR = "/output";
const OUTPUT_FILE = "entry.txt";

// ---- validation ------------------------------------------

// Length is counted in code points, not UTF-16 units, so a
// character outside the basic plane still counts as one.
function countChars(text: string): number {
  return Array.from(text).length;
}

// True when the text holds a line break, tab or any other
// control character. Such a line is not a clean single line.
function hasControlChar(text: string): boolean {
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < FIRST_PRINTABLE || code === DELETE_CODE) {
      return true;
    }
  }
  return false;
}

// Returns the entry unchanged when it is valid; throws with
// a plain reason otherwise. Rules: non-empty, a single line,
// no padding at either end, and at most 200 characters.
function validateEntry(text: string): string {
  const size = countChars(text);
  if (size < MIN_CHARS || text.trim().length === 0) {
    throw new Error("entry is empty");
  }
  if (text.includes(NEWLINE) || hasControlChar(text)) {
    throw new Error("entry must be one single line");
  }
  if (text !== text.trim()) {
    throw new Error("entry has stray space at an end");
  }
  if (size > MAX_CHARS) {
    const detail = size + " > " + MAX_CHARS;
    throw new Error("entry is too long: " + detail);
  }
  return text;
}

// ---- output location -------------------------------------

// The contest runner expects /output. OUTPUT_DIR is only an
// override for local testing; blank values are ignored.
function resolveOutputDir(): string {
  const override = (process.env.OUTPUT_DIR ?? "").trim();
  if (override.length > 0) {
    return override;
  }
  return DEFAULT_OUTPUT_DIR;
}

// ---- main ------------------------------------------------

// Only two file system calls: make the dir if it is missing,
// then write the file. Permissions and ownership of the
// output dir are left exactly as the runner set them.
async function main(): Promise<void> {
  const entry = validateEntry(JOKE);
  const outputDir = resolveOutputDir();
  const target = join(outputDir, OUTPUT_FILE);
  await mkdir(outputDir, { recursive: true });
  await writeFile(target, entry, { encoding: "utf8" });
  console.log("wrote " + countChars(entry) + " chars to " + target);
}

main().catch((error: unknown) => {
  const reason = error instanceof Error ? error.message : String(error);
  console.error("failed: " + reason);
  process.exitCode = 1;
});
