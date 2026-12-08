// Boost X Daily entrypoint.
// Validates the entry post list, then copies it into the output
// directory so the scoring harness reads exactly the committed bytes.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const sourcePath = resolve(botDir, "POSTS.json");
const targetDir = resolve(outputDir);
const targetPath = join(targetDir, "POSTS.json");

// A valid entry post is an x.com or twitter.com status URL whose
// final path segment is all digits.
const postPattern =
  /^https:\/\/(?:x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;

function loadPosts(path: string): string[] {
  const parsed: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("posts" in parsed) ||
    !Array.isArray((parsed as { posts: unknown }).posts)
  ) {
    throw new Error("POSTS.json must be an object with a posts array");
  }
  const posts = (parsed as { posts: unknown[] }).posts;
  if (posts.length < 1 || posts.length > 4) {
    throw new Error(`posts must hold 1 to 4 entries, found ${posts.length}`);
  }
  for (const post of posts) {
    if (typeof post !== "string" || !postPattern.test(post)) {
      throw new Error(`invalid post URL: ${String(post)}`);
    }
  }
  return posts as string[];
}

const posts = loadPosts(sourcePath);

mkdirSync(targetDir, { recursive: true });
copyFileSync(sourcePath, targetPath);

console.log(`validated ${posts.length} post(s)`);
console.log(targetPath);
