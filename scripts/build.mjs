// Wraps src/page.html (the page body, also used for the Claude preview) into a full
// HTML document for GitHub Pages, written to docs/index.html.
import { readFileSync, writeFileSync } from "node:fs";

const SITE = "https://nchain85-boop.github.io/framerate-lab/";
const TITLE = "Framerate Lab: tune your gaming laptop or PC";
const DESC = "Free personalised checklists for gaming laptops and desktops. Enter your specs or detect them, and get the Windows, driver, BIOS and in-game settings that matter for your hardware.";

let body = readFileSync(new URL("../src/page.html", import.meta.url), "utf8");
// Head-only tags move into <head>; everything else stays in <body>.
const headTags = [];
body = body.replace(/^<title>.*?<\/title>\n|^<meta [^>]*>\n|^<link [^>]*>\n/gm, (m) => {
  if (!m.startsWith("<title>") && !m.includes("claude:")) headTags.push(m.trim());
  return "";
});
const style = body.match(/<style>[\s\S]*?<\/style>/)[0];
body = body.replace(style, "").trim();

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${TITLE}</title>
<meta name="description" content="${DESC}">
<link rel="canonical" href="${SITE}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#d9480f">
<meta property="og:type" content="website">
<meta property="og:title" content="Framerate Lab">
<meta property="og:description" content="${DESC}">
<meta property="og:url" content="${SITE}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${headTags.filter((t) => !t.startsWith('<meta name="description"')).join("\n")}
<style>
:root { color-scheme: light; padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }
body { margin: 0; }
img { max-width: 100%; }
[hidden] { display: none !important; }
</style>
${style}
</head>
<body>
${body}
</body>
</html>
`;
writeFileSync(new URL("../docs/index.html", import.meta.url), html);
console.log("docs/index.html", html.length, "bytes");
