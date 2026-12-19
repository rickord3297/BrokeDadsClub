import { NextResponse } from "next/server";
import { getGuide } from "@/lib/guides";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { slug?: unknown; vote?: unknown };
  const slug = typeof body.slug === "string" ? body.slug.trim() : "";
  const vote = body.vote === "up" || body.vote === "down" ? body.vote : null;
  if (!vote || !slug || !getGuide(slug)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = createAdminClient();
  if (!supabase) return NextResponse.json({ ok: false }, { status: 503 });

  const { error } = await supabase.from("guide_feedback").insert({ slug, vote });
  if (error) {
    console.error("Guide feedback insert failed:", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
