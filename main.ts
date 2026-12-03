// Entry program for the boost-x-daily-20261203-0800 bounty (Node 22, standard library only).
//
// What it does: it reads POSTS.json from the repository root, checks that it holds
// a list of one to four X post addresses, and copies that file unchanged into the
// output directory. The house reads POSTS.json from the repository itself and scores
// the posts named there, so nothing this program writes changes the score; the copy
// just proves the program runs cleanly twice with the same bytes.
//
// The posts: four quotes by @mulan2009, each answering a different @makefunai post
// from the pool (ids at or above the floor post 2127714998575321542), each carrying
// make.fun and one of the entrant's play codes in its own words, each target post
// liked from @mulan2009 before submitting.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_FILE = 'POSTS.json';

// A post address is an x.com (or twitter.com) status link with digits only for the id.
const POST_ADDRESS = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/\w+\/status\/\d+$/;

function readPostList(): string[] {
  const raw = readFileSync(join(BOT_DIR, POSTS_FILE), 'utf8');
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
    throw new Error('POSTS.json must hold an object with a "posts" array');
  }
  const posts = (parsed as { posts: unknown[] }).posts;
  if (posts.length < 1 || posts.length > 4) {
    throw new Error(`POSTS.json must list 1 to 4 posts, found ${posts.length}`);
  }
  for (const post of posts) {
    if (typeof post !== 'string' || !POST_ADDRESS.test(post)) {
      throw new Error(`not a plain X post address: ${String(post)}`);
    }
  }
  return posts as string[];
}

const posts = readPostList();
if (new Set(posts).size !== posts.length) {
  throw new Error('POSTS.json lists the same post twice');
}

// The bounty wants every post from one X account, so refuse a mixed list early.
const handles = new Set(posts.map((post) => post.split('/')[3]));
if (handles.size !== 1) {
  throw new Error(`POSTS.json mixes ${handles.size} X accounts, expected one`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(join(BOT_DIR, POSTS_FILE), join(OUTPUT_DIR, POSTS_FILE));
console.log(`copied ${POSTS_FILE} with ${posts.length} posts to ${OUTPUT_DIR}`);
