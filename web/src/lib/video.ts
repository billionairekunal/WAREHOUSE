export type Video = { kind: "embed" | "file"; src: string; tall?: boolean };

/**
 * Turns a pasted video link (or embed code) into something we can play on our page, or null if we can't.
 * Only known players become iframes; any https video file plays in our own logo-free player.
 */
export function parseVideo(input: string | null | undefined): Video | null {
  let raw = (input ?? "").trim();
  raw = raw.match(/<iframe[^>]*\ssrc=["']([^"']+)/i)?.[1]?.replace(/&amp;/g, "&") ?? raw; // pasted embed code
  if (raw.startsWith("//")) raw = `https:${raw}`;
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  let u: URL;
  try { u = new URL(raw); } catch { return null; }
  if (u.username || u.password || u.port) return null;
  u.protocol = "https:";
  const host = u.hostname.toLowerCase().replace(/^(www|m)\./, "");
  const at = (...d: string[]) => d.some((x) => host === x || host.endsWith(`.${x}`));
  const path = (re: RegExp) => u.pathname.match(re);
  const embed = (src: string, tall = false): Video => ({ kind: "embed", src, tall });
  let m: RegExpMatchArray | null;

  if (at("youtube.com", "youtube-nocookie.com", "youtu.be")) {
    const id = host === "youtu.be" ? u.pathname.slice(1).split("/")[0] : u.searchParams.get("v") ?? path(/^\/(?:embed|shorts|live|v)\/([^/]+)/)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? embed(`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&iv_load_policy=3`, u.pathname.startsWith("/shorts/")) : null;
  }
  if (at("vimeo.com")) {
    if (!(m = path(/\/(\d{6,})(?:\/([0-9a-f]{6,}))?/))) return null;
    const h = m[2] ?? u.searchParams.get("h"); // unlisted videos carry a private code
    return embed(`https://player.vimeo.com/video/${m[1]}?autoplay=1&dnt=1&title=0&byline=0&portrait=0${h && /^[0-9a-f]+$/.test(h) ? `&h=${h}` : ""}`);
  }
  if (at("loom.com")) return (m = path(/^\/(?:share|embed)\/(?:[\w-]*-)?([0-9a-f]{32})/)) ? embed(`https://www.loom.com/embed/${m[1]}?autoplay=1&hide_owner=true&hide_share=true&hide_title=true&hideEmbedTopBar=true`) : null;
  if (at("wistia.com", "wistia.net", "wi.st")) return (m = path(/\/(?:medias|embed\/iframe|embed)\/(\w{10})/)) ? embed(`https://fast.wistia.net/embed/iframe/${m[1]}?autoPlay=true`) : null;
  if (at("mediadelivery.net")) return (m = path(/^\/(?:embed|play)\/(\d+)\/([0-9a-f-]{36})/)) ? embed(`https://iframe.mediadelivery.net/embed/${m[1]}/${m[2]}?autoplay=true`) : null;
  if (host === "play.gumlet.io") return (m = path(/^\/embed\/(\w+)/)) ? embed(`https://play.gumlet.io/embed/${m[1]}?autoplay=true`) : null;
  if (at("vidyard.com")) return (m = path(/^\/(?:watch\/)?([\w-]{10,})/)) ? embed(`https://play.vidyard.com/${m[1].replace(/\.html$/, "")}?autoplay=1`) : null;
  if (at("drive.google.com")) {
    const id = path(/\/file\/(?:u\/\d+\/)?d\/([\w-]+)/)?.[1] ?? u.searchParams.get("id");
    return id && /^[\w-]{20,}$/.test(id) ? embed(`https://drive.google.com/file/d/${id}/preview`) : null;
  }
  if (at("facebook.com", "fb.watch")) {
    if (u.pathname.startsWith("/plugins/video.php")) return parseVideo(u.searchParams.get("href"));
    const ok = host === "fb.watch" ? u.pathname.length > 1 : path(/\/(?:videos|reel|share\/[vr])\/\w/) || (path(/^\/watch\/?$/) && u.searchParams.get("v"));
    return ok ? embed(`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u.href)}&show_text=false`, /\/(reel|share\/r)\//.test(u.pathname)) : null;
  }
  if (at("instagram.com")) return (m = path(/\/(?:p|reels?|tv)\/([\w-]+)/)) ? embed(`https://www.instagram.com/p/${m[1]}/embed/`, true) : null;
  // Dailymotion, Streamable and TikTok are left out on purpose: they showed a blank box when tested from India
  if (host === "player.cloudinary.com") return path(/^\/embed\/?$/) && u.searchParams.get("public_id") ? embed(u.href) : null;
  // Cloudinary converts to MP4 (which every phone plays) when the link ends in .mp4
  if (host === "res.cloudinary.com" && u.pathname.includes("/video/upload/")) return { kind: "file", src: u.origin + u.pathname.replace(/\.\w{2,4}$/, "") + ".mp4" };
  if (at("dropbox.com")) {
    u.searchParams.delete("dl"); u.searchParams.set("raw", "1");
    return path(/\.(mp4|webm|m4v|mov)$/i) ? { kind: "file", src: u.href } : null;
  }
  return path(/\.(mp4|webm|m4v|mov)$/i) ? { kind: "file", src: u.href } : null;
}

// ponytail: the link is kept in the amenities list as "Video: <link>", so no database change is needed.
// Give it its own column if a listing ever needs more than one video.
const TAG = "Video: ";
export const isVideoEntry = (a: string) => a.startsWith(TAG);
export const videoLink = (amenities: string[] | null | undefined) => amenities?.find(isVideoEntry)?.slice(TAG.length) ?? "";
export const withVideo = (amenities: string[] | null | undefined, link: string) =>
  [...(amenities ?? []).filter((a) => !isVideoEntry(a)), ...(link.trim() ? [TAG + link.trim()] : [])];

export const VIDEO_HELP = "Can't play this link. Paste a link from YouTube, Vimeo, Cloudinary, Google Drive, Facebook, Instagram, Loom or Dropbox, or a link ending in .mp4";
