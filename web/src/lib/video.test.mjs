// run: node --test src/lib/video.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { parseVideo, videoLink, withVideo } from "./video.ts";

const plays = {
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5s": "nocookie.com/embed/dQw4w9WgXcQ",
  "youtu.be/dQw4w9WgXcQ?si=abc": "/embed/dQw4w9WgXcQ",
  "https://youtube.com/shorts/dQw4w9WgXcQ": "/embed/dQw4w9WgXcQ",
  "https://m.youtube.com/live/dQw4w9WgXcQ": "/embed/dQw4w9WgXcQ",
  '<iframe width="560" src="https://www.youtube.com/embed/dQw4w9WgXcQ?si=x&amp;a=1" title="x"></iframe>': "/embed/dQw4w9WgXcQ",
  "https://vimeo.com/76979871": "player.vimeo.com/video/76979871",
  "https://vimeo.com/76979871/abcdef1234": "&h=abcdef1234",
  "https://player.vimeo.com/video/76979871?h=abcdef1234": "&h=abcdef1234",
  "https://www.loom.com/share/0123456789abcdef0123456789abcdef": "loom.com/embed/0123",
  "https://acme.wistia.com/medias/abcde12345": "iframe/abcde12345",
  "https://iframe.mediadelivery.net/play/123/01234567-89ab-cdef-0123-456789abcdef": "/embed/123/01234567",
  "https://drive.google.com/file/d/1aBcDeFgHiJkLmNoPqRsTuVwX/view?usp=sharing": "/preview",
  "https://drive.google.com/open?id=1aBcDeFgHiJkLmNoPqRsTuVwX": "/preview",
  "https://www.facebook.com/page/videos/123456": "plugins/video.php?href=https%3A",
  "https://fb.watch/abc123/": "plugins/video.php",
  "https://www.instagram.com/reel/Cabc_-123/?igsh=1": "/p/Cabc_-123/embed",
  "https://res.cloudinary.com/demo/video/upload/v1/dog.mov": "/v1/dog.mp4",
  "https://res.cloudinary.com/demo/video/upload/dog": "/dog.mp4",
  "https://www.dropbox.com/scl/fi/x/tour.mp4?rlkey=k&dl=0": "raw=1",
  "http://example.com/tour.MP4": "https://example.com/tour.MP4",
};
for (const [link, want] of Object.entries(plays)) test(`plays ${link}`, () => assert.ok(parseVideo(link)?.src.includes(want), parseVideo(link)?.src));

for (const link of ["", "hello", "javascript:alert(1)//x.mp4", "data:text/html,x", "https://owner-site.com", "https://www.tiktok.com/@x/video/7123456789", "https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ",
  "https://evilyoutube.com/watch?v=dQw4w9WgXcQ", "https://youtube.com/@channel", "https://youtube.com@evil.com/a.mp4", "https://facebook.com/somepage", '"><script>'])
  test(`refuses ${link}`, () => assert.equal(parseVideo(link), null));

test("always https", () => { for (const l of Object.keys(plays)) assert.match(parseVideo(l).src, /^https:\/\//); });
test("stored next to amenities", () => {
  const a = withVideo(withVideo(["CCTV"], "https://vimeo.com/1234567"), " https://youtu.be/x ");
  assert.deepEqual(a, ["CCTV", "Video: https://youtu.be/x"]);
  assert.equal(videoLink(a), "https://youtu.be/x");
  assert.deepEqual(withVideo(a, ""), ["CCTV"]);
});
