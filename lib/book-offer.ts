"use client";

/**
 * Remembers, in this browser, that the person arrived through the book's QR code
 * (myweightlossjournal.com/book), so their free trial is the longer book owners' one,
 * or through a member's invite link (myweightlossjournal.com/join/CODE).
 * Kept for 60 days. Browser storage can be blocked, so every access is guarded.
 */
const KEY = "wlj-book-offer";
const INVITE_KEY = "wlj-invite";
const KEEP_MS = 60 * 86_400_000;

export function saveBookOffer() {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* storage unavailable: the person still gets the standard trial */
  }
}

export function hasBookOffer(): boolean {
  try {
    const at = Number(localStorage.getItem(KEY));
    return Boolean(at) && Date.now() - at < KEEP_MS;
  } catch {
    return false;
  }
}

/** Invite codes are 8 letters and numbers. */
export const cleanInviteCode = (code: string) => {
  const c = code.trim().toUpperCase();
  return /^[A-Z0-9]{6,12}$/.test(c) ? c : null;
};

export function saveInvite(code: string) {
  const c = cleanInviteCode(code);
  if (!c) return;
  try {
    localStorage.setItem(INVITE_KEY, JSON.stringify({ code: c, at: Date.now() }));
  } catch {
    /* storage unavailable: the person still gets the standard trial */
  }
}

/** The invite code saved in this browser, if it is still fresh. */
export function savedInvite(): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(INVITE_KEY) ?? "null") as { code?: string; at?: number } | null;
    if (!v?.code || !v.at || Date.now() - v.at > KEEP_MS) return null;
    return cleanInviteCode(v.code);
  } catch {
    return null;
  }
}

const GYM_KEY = "wlj-gym";

/** Remembers the gym page the person came through (myweightlossjournal.com/gym/SLUG). */
export function saveGym(slug: string) {
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) return;
  try {
    localStorage.setItem(GYM_KEY, JSON.stringify({ slug, at: Date.now() }));
  } catch {
    /* storage unavailable */
  }
}

export function savedGym(): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(GYM_KEY) ?? "null") as { slug?: string; at?: number } | null;
    if (!v?.slug || !v.at || Date.now() - v.at > KEEP_MS) return null;
    return v.slug;
  } catch {
    return null;
  }
}
