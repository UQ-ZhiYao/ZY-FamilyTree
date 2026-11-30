// Zenith Yield · 枝叶 — "preview" server function (Supabase Edge Function).
// The chat calls this for a link someone sent. It opens the page and returns its title, description,
// picture and site name so the chat can show a proper preview card.
//
// Deploy with "Verify JWT" ON (the default): only signed-in family members can use it.
// No secrets needed.

type Preview = { url: string; title: string; description: string; image: string; site: string; icon: string; kind?: string; lat?: number; lng?: number; videoId?: string };

const env = (k: string) => (globalThis as any).Deno?.env.get(k) ?? "";
const MAX_BYTES = 600_000;
const TIMEOUT_MS = 6000;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// ---------- reading the page ----------
const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };
export function decode(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z#0-9]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

function attr(tag: string, name: string): string {
  const m = new RegExp("\\b" + name + "\\s*=\\s*(\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i").exec(tag);
  return m ? (m[2] ?? m[3] ?? m[4] ?? "") : "";
}

export function parse(html: string, pageUrl: string): Preview {
  const head = html.slice(0, 300_000);
  const meta: Record<string, string> = {};
  for (const m of head.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const key = (attr(tag, "property") || attr(tag, "name") || attr(tag, "itemprop")).toLowerCase();
    const val = attr(tag, "content");
    if (key && val && !(key in meta)) meta[key] = decode(val);
  }
  const titleTag = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(head);
  let icon = "";
  for (const m of head.matchAll(/<link\b[^>]*>/gi)) {
    const rel = attr(m[0], "rel").toLowerCase();
    if (/(^|\s)(icon|shortcut icon|apple-touch-icon)(\s|$)/.test(rel)) { icon = attr(m[0], "href"); if (rel.includes("apple")) break; }
  }
  const abs = (u: string) => { try { return u ? new URL(decode(u), pageUrl).href : ""; } catch { return ""; } };
  const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  let host = "";
  try { host = new URL(pageUrl).hostname.replace(/^www\./, ""); } catch { /* keep empty */ }
  return {
    url: pageUrl,
    title: cut(meta["og:title"] || meta["twitter:title"] || (titleTag ? decode(titleTag[1]) : "") || host, 160),
    description: cut(meta["og:description"] || meta["twitter:description"] || meta["description"] || "", 300),
    image: abs(meta["og:image:secure_url"] || meta["og:image"] || meta["og:image:url"] || meta["twitter:image"] || meta["twitter:image:src"] || meta["image"] || ""),
    site: cut(meta["og:site_name"] || meta["application-name"] || host, 60),
    icon: abs(icon) || (host ? "https://" + new URL(pageUrl).hostname + "/favicon.ico" : ""),
  };
}

// ---------- YouTube and map links ----------
export function youtubeId(url: string): string {
  const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  return m ? m[1] : "";
}

export function isMapUrl(url: string): boolean {
  try {
    const u = new URL(url);
    const h = u.hostname.toLowerCase();
    return (/(^|\.)google\.[a-z.]+$/.test(h) && u.pathname.startsWith("/maps")) || /^maps\.google\./.test(h) || h === "maps.app.goo.gl" ||
      (h === "goo.gl" && u.pathname.startsWith("/maps")) || h === "maps.apple.com" || h.endsWith("waze.com");
  } catch { return false; }
}

// Google place pages: title "Name · Address", description "★★★★☆ · Category"
export function placeDetails(title: string, desc: string): { name: string; address: string; category: string; rating: string } {
  const t = /^google/i.test(title) ? [] : title.split(" · ").map((x) => x.trim()).filter(Boolean);
  const d = /google/i.test(desc) ? [] : desc.split(/\s+·\s+/).map((x) => x.trim()).filter(Boolean);
  const isRating = (x: string) => /^[★☆\s\d.,()]+$/.test(x) || /^\d[\d.,]*\s*(stars?|星|reviews?|条评价)/i.test(x);
  const cat = d.filter((x) => !isRating(x) && !/^[$¥€£₩]+$/.test(x) && x.length <= 40);
  let rating = "";
  const r = d.find(isRating);
  if (r) {
    const num = /(\d(?:[.,]\d)?)/.exec(r.replace(/\(.*\)/, ""));
    if (num && +num[1].replace(",", ".") <= 5) rating = num[1].replace(",", ".");
    else if (/★/.test(r)) rating = String((r.match(/★/g) || []).length);
  }
  return { name: t[0] || "", address: t.slice(1).join(", "), category: cat[0] || "", rating };
}

// "Name, street, city" written as one place name
export function splitPlace(name: string, address: string): { name: string; address: string } {
  if (address || !name.includes(", ")) return { name, address };
  const i = name.indexOf(", ");
  return { name: name.slice(0, i), address: name.slice(i + 2) };
}

// place name and position written in a map link
export function mapInfo(url: string): { name: string; lat?: number; lng?: number; site: string } | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  const h = u.hostname.toLowerCase();
  // a consent or sign-in page keeps the real map link in "continue"
  const cont = u.searchParams.get("continue");
  if (cont && /google\./.test(h) && !u.pathname.startsWith("/maps")) return mapInfo(cont);
  const site = h === "maps.apple.com" ? "Apple Maps" : (h.endsWith("waze.com") ? "Waze" : "Google Maps");
  const num = (v: string | null | undefined) => (v !== null && v !== undefined && v !== "" && !isNaN(+v) ? +v : undefined);
  const pair = (v: string | null) => { const m = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/.exec(decodeURIComponent(v || "")); return m ? [+m[1], +m[2]] : null; };
  const href = decodeURIComponent(u.href);
  let name = "";
  let lat: number | undefined;
  let lng: number | undefined;
  const place = /\/maps\/place\/([^/@?]+)/.exec(u.pathname);
  if (place) name = decodeURIComponent(place[1].replace(/\+/g, " "));
  const d34 = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(href);
  const at = /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(href);
  if (d34) { lat = num(d34[1]); lng = num(d34[2]); } else if (at) { lat = num(at[1]); lng = num(at[2]); }
  for (const k of ["ll", "q", "query", "destination", "daddr", "sll"]) {
    const v = u.searchParams.get(k);
    if (!v) continue;
    const pr = pair(v);
    if (pr && lat === undefined) { lat = pr[0]; lng = pr[1]; } else if (!pr && !name && k !== "ll" && k !== "sll") name = v.replace(/\+/g, " ");
  }
  if (!name) name = u.searchParams.get("address") || u.searchParams.get("name") || "";
  if (lat !== undefined && (Math.abs(lat) > 90 || Math.abs(lng!) > 180)) { lat = undefined; lng = undefined; }
  return { name: name.trim(), lat, lng, site };
}

// ---------- safety: never reach the server's own network ----------
export function privateAddress(ip: string): boolean {
  const v = ip.toLowerCase();
  if (v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:")) return true;
  const p = v.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => isNaN(n))) return false;
  return p[0] === 10 || p[0] === 127 || p[0] === 0 || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) || p[0] >= 224;
}

async function safeHost(u: URL): Promise<boolean> {
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  if (u.port && !["80", "443", ""].includes(u.port)) return false;
  const h = u.hostname;
  if (!h || h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || !h.includes(".")) return false;
  if (/^[\d.]+$/.test(h) || h.includes(":")) return !privateAddress(h.replace(/^\[|\]$/g, ""));
  try {
    const D = (globalThis as any).Deno;
    const a = await D.resolveDns(h, "A").catch(() => []);
    const aaaa = await D.resolveDns(h, "AAAA").catch(() => []);
    const all = [...a, ...aaaa];
    return all.length > 0 && !all.some(privateAddress);
  } catch { return false; }
}

async function fetchPage(start: string): Promise<{ html: string; url: string; image?: boolean }> {
  let url = start;
  for (let hop = 0; hop < 5; hop++) {
    const u = new URL(url);
    if (!(await safeHost(u))) throw new Error("blocked");
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    const res = await fetch(u.href, {
      redirect: "manual",
      signal: ctl.signal,
      headers: { "user-agent": "Mozilla/5.0 (compatible; ZenithYieldPreview/1.0; +family chat link preview)", accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5", "accept-language": "zh-CN,zh;q=0.9,en;q=0.8" },
    }).finally(() => clearTimeout(timer));
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) { url = new URL(res.headers.get("location")!, u).href; continue; }
    if (!res.ok) throw new Error("status " + res.status);
    const type = res.headers.get("content-type") || "";
    if (type.startsWith("image/")) { res.body?.cancel(); return { html: "", url, image: true }; }
    if (!type.includes("html")) { res.body?.cancel(); return { html: "", url }; }
    const reader = res.body!.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (size < MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); size += value.length;
      // the head is all we need
      if (new TextDecoder().decode(value).toLowerCase().includes("</head>")) break;
    }
    reader.cancel().catch(() => {});
    const buf = new Uint8Array(size); let o = 0; for (const c of chunks) { buf.set(c, o); o += c.length; }
    const cs = /charset=([\w-]+)/i.exec(type)?.[1] || /<meta[^>]+charset=["']?([\w-]+)/i.exec(new TextDecoder().decode(buf.slice(0, 4000)))?.[1] || "utf-8";
    let html = "";
    try { html = new TextDecoder(cs.toLowerCase()).decode(buf); } catch { html = new TextDecoder().decode(buf); }
    return { html, url };
  }
  throw new Error("too many redirects");
}

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "content-type": "application/json", "cache-control": "public, max-age=86400" } });
  let url = "";
  try { url = String((await req.json()).url || ""); } catch { /* empty */ }
  if (!/^https?:\/\//i.test(url) || url.length > 2000) return json({ error: "bad url" }, 400);
  try {
    // YouTube: the video's own title and channel
    const vid = youtubeId(url);
    if (vid) {
      let title = "";
      let author = "";
      try {
        const r = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + vid), { signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (r.ok) { const j = await r.json(); title = j.title || ""; author = j.author_name || ""; }
      } catch { /* keep empty */ }
      return json({ url, title: title || "YouTube", description: author, image: "https://i.ytimg.com/vi/" + vid + "/hqdefault.jpg", site: "YouTube", icon: "", kind: "video", videoId: vid });
    }
    // Map links: open short links to find the place and its position
    if (isMapUrl(url)) {
      let info = mapInfo(url);
      let meta: Preview | null = null;
      try {
        const page = await fetchPage(url);
        const fin = mapInfo(page.url);
        if (fin && (fin.name || fin.lat !== undefined)) info = fin;
        if (page.html) meta = parse(page.html, page.url);
      } catch { /* the link itself may be enough */ }
      const pd = placeDetails(meta?.title || "", meta?.description || "");
      const sp = splitPlace(pd.name || info?.name || "", pd.address);
      return json({ url, title: sp.name || (info?.site ?? "Map"), description: "", category: pd.category, address: sp.address, rating: pd.rating, image: "", site: info?.site ?? "Map", icon: "", kind: "map", lat: info?.lat, lng: info?.lng });
    }
    const page = await fetchPage(url);
    if (page.image) {
      const host = new URL(page.url).hostname.replace(/^www\./, "");
      return json({ url: page.url, title: host, description: "", image: page.url, site: host, icon: "" });
    }
    return json(parse(page.html, page.url));
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 200);
  }
}

if (!env("ZY_TEST")) (globalThis as any).Deno.serve(handle);
