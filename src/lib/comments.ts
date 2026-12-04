"use client";

import { STORAGE_EVENT } from "@/lib/storage";

/**
 * Per-episode comments, kept in this browser only.
 *
 * There is no account system or comment backend, so threads are local to the
 * device. Swapping this module for `fetch` calls to a real API is the only
 * change needed to share them between visitors.
 */
export type Comment = {
  id: string;
  /** Display name. */
  n: string;
  /** Text. */
  t: string;
  at: number;
  /** Hidden behind a spoiler gate. */
  sp: boolean;
  /** Parent comment id for replies. */
  pid?: string;
  /** Like count. */
  l: number;
};

export type Commenter = { name: string; ids: string[]; liked: string[] };

const COMMENTS_KEY = "kumanime.comments.v1";
const USER_KEY = "kumanime.commenter.v1";
// Keys from before the rename. Read as a fallback so existing local comments survive.
const LEGACY_KEYS: Record<string, string> = {
  [COMMENTS_KEY]: "nizora.comments.v1",
  [USER_KEY]: "nizora.commenter.v1",
};
const MAX_PER_THREAD = 300;

type Store = Record<string, Comment[]>;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key) ?? localStorage.getItem(LEGACY_KEYS[key] ?? "") ?? "null";
    const parsed = JSON.parse(raw) as T | null;
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT));
  } catch {
    // Storage full or disabled, comments are a nicety, never fatal.
  }
}

export const threadKey = (slug: string, episode: number) => `${slug}:${episode}`;

export function getComments(key: string): Comment[] {
  const store = readJson<Store>(COMMENTS_KEY, {});
  return Array.isArray(store[key]) ? store[key] : [];
}

export function getCommenter(): Commenter {
  const user = readJson<Partial<Commenter>>(USER_KEY, {});
  return {
    name: typeof user.name === "string" ? user.name : "",
    ids: Array.isArray(user.ids) ? user.ids : [],
    liked: Array.isArray(user.liked) ? user.liked : [],
  };
}

export function addComment(key: string, input: Omit<Comment, "id" | "at" | "l">): void {
  const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const store = readJson<Store>(COMMENTS_KEY, {});
  const thread = [...(store[key] ?? []), { ...input, id, at: Date.now(), l: 0 }].slice(
    -MAX_PER_THREAD
  );
  writeJson(COMMENTS_KEY, { ...store, [key]: thread });

  const user = getCommenter();
  writeJson(USER_KEY, { ...user, name: input.n, ids: [...user.ids, id] });
}

export function removeComment(key: string, id: string): void {
  const store = readJson<Store>(COMMENTS_KEY, {});
  writeJson(COMMENTS_KEY, {
    ...store,
    [key]: (store[key] ?? []).filter((item) => item.id !== id && item.pid !== id),
  });
}

/** Toggle this visitor's like on a comment. */
export function toggleLike(key: string, id: string): void {
  const user = getCommenter();
  const liked = user.liked.includes(id);
  const store = readJson<Store>(COMMENTS_KEY, {});

  writeJson(COMMENTS_KEY, {
    ...store,
    [key]: (store[key] ?? []).map((item) =>
      item.id === id ? { ...item, l: Math.max(0, item.l + (liked ? -1 : 1)) } : item
    ),
  });
  writeJson(USER_KEY, {
    ...user,
    liked: liked ? user.liked.filter((x) => x !== id) : [...user.liked, id],
  });
}
