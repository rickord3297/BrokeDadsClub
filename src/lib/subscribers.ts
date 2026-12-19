import { after } from "next/server";
import type { Attribution } from "@/lib/attribution";
import { normalizeEmail } from "@/lib/email";
import { sendWelcomeEmail } from "@/lib/welcome-email";
import { createPublicClient } from "@/lib/supabase/public";

export type AddSubscriberResult =
  | { ok: true; stored: boolean }
  | { ok: false; message: string };

/** Inserts into `subscribers`. Duplicates count as success. `stored` is false when Supabase isn't configured. */
export async function addSubscriber(
  email: string,
  source = "",
  attribution: Attribution = {},
): Promise<AddSubscriberResult> {
  const normalized = normalizeEmail(email);
  const cleanSource = source.trim().slice(0, 120);

  const supabase = createPublicClient();
  if (!supabase) return { ok: true, stored: false };

  // Try the richest row first, then fall back if a column is missing, so a signup is never lost.
  type Row = { email: string; source?: string } & Attribution;
  const withSource: Row = cleanSource ? { email: normalized, source: cleanSource } : { email: normalized };
  const attempts: Row[] = Object.keys(attribution).length
    ? [{ ...withSource, ...attribution }, withSource]
    : [withSource];
  if (cleanSource) attempts.push({ email: normalized });

  let error: { code?: string; message: string } | null = null;
  for (const row of attempts) {
    ({ error } = await supabase.from("subscribers").insert(row));
    if (!error || error.code === "23505") break;
  }
  if (error && error.code !== "23505") {
    return { ok: false, message: error.message };
  }
  if (!error) {
    after(() => sendWelcomeEmail(normalized));
  }
  return { ok: true, stored: true };
}
