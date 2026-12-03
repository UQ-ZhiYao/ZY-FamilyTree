// Zenith Yield · 枝叶 — "push" server function (Supabase Edge Function).
// Every new chat message calls this (see zy_push_hook in schema.sql). It sends a phone notification
// to everyone who should see the message and has turned notifications on.
//
// Secrets it needs (Supabase → Edge Functions → Secrets):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY   the notification key pair (README explains how to make one)
//   VAPID_SUBJECT                          mailto:you@example.com — how push services can reach the site owner
//   PUSH_HOOK_SECRET                       the same random text stored in zy_settings.push_secret
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
// Deploy with "Verify JWT" turned OFF — the database calls it with PUSH_HOOK_SECRET instead.

import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

type Msg = { id: string; family_id: string; room: string; sender_name: string; body: string; photo_path: string };
type Sub = { endpoint: string; p256dh: string; auth: string };
type Db = {
  message(id: string): Promise<Msg | null>;
  familyName(fid: string): Promise<string>;
  clanSurname(cid: string): Promise<string>;
  targets(id: string): Promise<Sub[]>;
  forget(endpoint: string): Promise<void>;
};
type Send = (sub: Sub, payload: string) => Promise<{ statusCode?: number }>;

const env = (k: string) => (globalThis as any).Deno?.env.get(k) ?? "";

// What the notification says.
export function compose(m: Msg, family: string, surname: string) {
  const who = m.sender_name || "家人";
  const text = (m.body || "").trim() || (m.photo_path ? "[照片]" : "");
  const short = text.length > 140 ? text.slice(0, 139) + "…" : text;
  if (m.room.startsWith("dm:")) return { title: who, body: short };
  const group = m.room.startsWith("clan:") && surname ? surname + "氏 · 家族群" : (family ? family + " · 家族群" : "家族群");
  return { title: group, body: who + "：" + short };
}

export async function handle(req: Request, db: Db, send: Send, secret: string): Promise<Response> {
  if (!secret || req.headers.get("x-zy-hook") !== secret) return new Response("forbidden", { status: 403 });
  let id = "";
  try { id = String((await req.json()).message_id || ""); } catch (_) { /* bad body */ }
  if (!id) return Response.json({ sent: 0, reason: "no message" }, { status: 400 });
  const m = await db.message(id);
  if (!m) return Response.json({ sent: 0, reason: "message not found" });
  const subs = await db.targets(id);
  if (!subs.length) return Response.json({ sent: 0 });
  const family = m.room.startsWith("dm:") ? "" : await db.familyName(m.family_id);
  const surname = m.room.startsWith("clan:") ? await db.clanSurname(m.room.slice(5)) : "";
  const n = compose(m, family, surname);
  const payload = JSON.stringify({ ...n, room: m.room, tag: "zy-" + m.room, url: "app/Chat.dc.html?room=" + encodeURIComponent(m.room) });
  let sent = 0, gone = 0, failed = 0;
  await Promise.all(subs.map(async (s) => {
    try { await send(s, payload); sent++; }
    catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      // 404 / 410: that phone uninstalled the app or turned notifications off — stop sending to it.
      if (code === 404 || code === 410) { gone++; await db.forget(s.endpoint); } else {
        failed++;
        console.error("push failed", code, (e as { body?: string }).body || String(e), s.endpoint.slice(0, 60));
      }
    }
  }));
  console.log("push", m.room, { targets: subs.length, sent, gone, failed });
  return Response.json({ sent, gone, failed });
}

function realDb(): Db {
  const sb = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  return {
    async message(id) { const r = await sb.from("messages").select("id,family_id,room,sender_name,body,photo_path").eq("id", id).maybeSingle(); return (r.data as Msg) || null; },
    async familyName(fid) { const r = await sb.from("families").select("name").eq("id", fid).maybeSingle(); return (r.data && r.data.name) || ""; },
    async clanSurname(cid) { const r = await sb.from("clans").select("surname").eq("id", cid).maybeSingle(); return (r.data && r.data.surname) || ""; },
    async targets(id) { const r = await sb.rpc("zy_push_targets", { p_msg: id }); if (r.error) throw r.error; return (r.data as Sub[]) || []; },
    async forget(endpoint) { await sb.from("push_subs").delete().eq("endpoint", endpoint); },
  };
}

function realSend(): Send {
  webpush.setVapidDetails(env("VAPID_SUBJECT") || "mailto:admin@example.com", env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
  return (s, payload) => webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 24 * 3600, urgency: "high" });
}

if (!env("ZY_TEST")) {
  const db = realDb();
  const send = realSend();
  (globalThis as any).Deno.serve((req: Request) => handle(req, db, send, env("PUSH_HOOK_SECRET")));
}
