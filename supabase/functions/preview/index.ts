// Zenith Yield · 枝叶 — "preview" server function (Supabase Edge Function).
// The chat calls this for a link someone sent. It opens the page and returns its title, description,
// picture and site name so the chat can show a proper preview card.
//
// Deploy with "Verify JWT" ON (the default): only signed-in family members can use it.
// No secrets needed.

type Preview = { url: string; title: string; description: string; image: string; site: string; icon: string };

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
