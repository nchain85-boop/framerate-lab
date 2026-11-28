// Builds the static site into docs/ for GitHub Pages.
//   src/page.html  main page body (markup + app script), with <!--HEADER--> etc. markers
//   src/styles.css shared styles
//   src/data.js    checklist items, hardware database and game guides (shared with the browser)
// Run: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, readdirSync } from "node:fs";
import vm from "node:vm";

const root = new URL("..", import.meta.url);
const src = (p) => new URL("src/" + p, root);
const out = (p) => new URL("docs/" + p, root);

const SITE = "https://nchain85-boop.github.io/framerate-lab/";
const REPO = "https://github.com/nchain85-boop/framerate-lab";
const ctx = {};
vm.runInNewContext(readFileSync(src("data.js"), "utf8"), ctx);
const { GAMES, REVIEWED, LAPTOPS, BOARDS } = ctx.FL;
const reviewedText = new Date(REVIEWED + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = (s) => String(s).replace(/<[^>]+>/g, "");
const issueUrl = (title) => REPO + "/issues/new?template=correction.yml&title=" + encodeURIComponent(title);
const REQUEST_URL = REPO + "/issues/new?template=guide-request.yml";

const FONTS = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..800&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;600&display=swap";

function head({ title, desc, path, base, jsonld = [] }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#0a0d12">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Framerate Lab">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="${base}styles.css">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}
</head>
<body>`;
}

const LOGO = `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="24" height="24" rx="6" fill="none" stroke="currentColor" stroke-width="2"/><polyline points="5,17 9,12 13,15 17,8 21,10" fill="none" stroke="var(--ip-accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function header(base) {
  const h = (id) => (base ? base : "") + "#" + id;
  return `<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="${base || "./"}" aria-label="Framerate Lab home">${LOGO}<span class="brand-name">Framerate Lab</span></a>
    <nav class="main" aria-label="Main">
      <a href="${h("hardware")}">Hardware</a>
      <a href="${h("checklist")}">Checklist</a>
      <a href="${h("games")}">Games</a>
      <a href="${h("test")}">Test</a>
      <a href="${h("brands")}">Brands</a>
      <a href="${h("standards")}">Our standards</a>
    </nav>
    <a class="hdr-cta" href="${h("hardware")}">Tune my machine</a>
  </div>
</header>`;
}

const ICONS = {
  risk: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 16H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 10v4M12 16.5v.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  date: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  indep: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 18L18 6" stroke="currentColor" stroke-width="1.8"/></svg>`,
  open: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};

function standards() {
  return `  <div class="band" id="standards">
    <div class="section wrap">
      <div class="sec-head plain">
        <span class="eyebrow">Our standards</span>
        <h2>How this guide stays trustworthy</h2>
        <p>Bad tuning advice can cost you stability or hardware. These are the rules every recommendation here follows.</p>
      </div>
      <div class="standards">
        <div class="standard">${ICONS.risk}<h3>Every change labelled by risk</h3><p>Safe, Moderate or Advanced, with what to do if something goes wrong. Advanced tweaks stay hidden until you ask for them.</p></div>
        <div class="standard">${ICONS.date}<h3>Reviewed and dated</h3><p>Each guide shows when it was last reviewed, currently ${reviewedText}. Settings paths are written for Windows 11 and current driver apps.</p></div>
        <div class="standard">${ICONS.indep}<h3>Independent</h3><p>No ads, sponsors or affiliate links, and no tracking. Not affiliated with NVIDIA, AMD, Intel, Microsoft or any game publisher.</p></div>
        <div class="standard">${ICONS.open}<h3>Open and correctable</h3><p>All advice is public on GitHub. If a menu has moved or something is wrong, <a href="${issueUrl("Correction: ")}">report it</a> and it gets fixed.</p></div>
      </div>
    </div>
  </div>`;
}

function footer(base) {
  const h = (id) => (base ? base : "") + "#" + id;
  return `<footer class="site">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="${base || "./"}">${LOGO}<span>Framerate Lab</span></a>
        <p>Free, independent tuning guides for gaming laptops and desktops, personalised to your hardware.</p>
      </div>
      <div><h4>Game guides</h4><ul>${GAMES.map((g) => `<li><a href="${base}games/${g.slug}/">${esc(g.name)}</a></li>`).join("")}</ul></div>
      <div><h4>Brand guides</h4><ul>${LAPTOPS.map((l) => `<li><a href="${base}laptops/${l.slug}/">${esc(l.name)}</a></li>`).join("")}${BOARDS.map((b) => `<li><a href="${base}motherboards/${b.slug}/">${esc(b.name)} motherboards</a></li>`).join("")}</ul></div>
      <div><h4>Tune</h4><ul>
        <li><a href="${h("hardware")}">Your hardware</a></li><li><a href="${h("checklist")}">Checklist</a></li>
        <li><a href="${h("test")}">Throttling check</a></li><li><a href="${h("test")}">Benchmark comparison</a></li><li><a href="${h("frame-budget")}">Frame budget</a></li><li><a href="${h("temps")}">Temperatures</a></li><li><a href="${h("tools")}">Tools</a></li>
      </ul></div>
      <div><h4>Project</h4><ul>
        <li><a href="${h("standards")}">Our standards</a></li>
        <li><a href="${issueUrl("Correction: ")}">Report an error</a></li>
        <li><a href="${REQUEST_URL}">Request a guide</a></li>
        <li><a href="${REPO}">Source on GitHub</a></li>
        <li><a href="${REPO}/commits/main">Change history</a></li>
      </ul></div>
    </div>
    <div class="foot-base">
      <span>Last reviewed ${reviewedText}. Nothing you enter leaves your browser.</span>
      <span>Not affiliated with NVIDIA, AMD, Intel, Microsoft or any game publisher. Trademarks belong to their owners.</span>
    </div>
  </div>
</footer>
<script>
(function () {
  // Gentle rise for content below the fold. Content is visible at rest; skipped for reduced motion.
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove("pending"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".sec-head, .section .panel, .brand-card, .tool-card, .standard, .myth, .table-wrap, .calc, .faq details, .priority").forEach(function (el) {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("reveal", "pending"); io.observe(el); }
  });
})();
</script>`;
}

// ---------- main page ----------
rmSync(out("games"), { recursive: true, force: true });
rmSync(out("laptops"), { recursive: true, force: true });
rmSync(out("motherboards"), { recursive: true, force: true });
mkdirSync(out(""), { recursive: true });
const mainDesc = "Free personalised tuning for gaming laptops and desktops. Enter or detect your specs and get the Windows, driver, BIOS and in-game settings that matter for your exact hardware.";
const mainLd = [
  { "@context": "https://schema.org", "@type": "WebSite", name: "Framerate Lab", url: SITE, description: mainDesc },
  { "@context": "https://schema.org", "@type": "WebApplication", name: "Framerate Lab", url: SITE, applicationCategory: "UtilitiesApplication", operatingSystem: "Windows", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, dateModified: REVIEWED }
];
let page = readFileSync(src("page.html"), "utf8")
  .replace("<!--HEADER-->", header(""))
  .replace("<!--FOOTER-->", footer(""))
  .replace("<!--STANDARDS-->", standards())
  .replace("<!--REVIEWED-->", reviewedText)
  .replace("<!--BRANDS-->", LAPTOPS.map((l) => `<a class="brand-card" href="laptops/${l.slug}/"><b>${esc(l.name)}</b><span>${esc(l.app)}</span></a>`).join("") + `<a class="brand-card" href="#checklist"><b>Brand not listed?</b><span>The checklist covers any laptop</span></a>`)
  .replace("<!--BOARDS-->", BOARDS.map((b) => `<a class="brand-card" href="motherboards/${b.slug}/"><b>${esc(b.name)}</b><span>${esc(b.bios)}</span></a>`).join(""))
  .replace("<!--REQUEST-->", REQUEST_URL);
writeFileSync(out("index.html"), head({ title: "Framerate Lab: tune your gaming laptop or PC", desc: mainDesc, path: "", base: "", jsonld: mainLd }) + "\n" + page + "\n</body>\n</html>\n");
copyFileSync(src("styles.css"), out("styles.css"));
copyFileSync(src("data.js"), out("data.js"));
copyFileSync(src("tools.js"), out("tools.js"));
// static files (favicon, social image, robots.txt, search engine verification) copied as-is
for (const f of readdirSync(src("static"))) copyFileSync(src("static/" + f), out(f));

// ---------- game pages ----------
const S0 = {}; // no hardware: default recommendations
const val = (v) => (typeof v === "function" ? v(S0) : v);
const txt = (v) => { const r = val(v); return typeof r === "object" ? r.t : r; };

for (const g of GAMES) {
  const base = "../../";
  const path = `games/${g.slug}/`;
  const title = `${g.name} best settings for FPS and low input lag`;
  const desc = `The ${g.name} settings that matter for FPS, frame pacing and visibility, with what each one does. Reviewed ${reviewedText}. Personalise them for your GPU, VRAM and monitor.`;
  const others = GAMES.filter((o) => o.id !== g.id);
  const boundText = g.bound === "Both" ? "Can be CPU or GPU-limited" : `Usually ${g.bound}-limited`;
  const ld = [
    { "@context": "https://schema.org", "@type": "Article", headline: title, description: desc, dateModified: REVIEWED, author: { "@type": "Organization", name: "Framerate Lab", url: SITE }, publisher: { "@type": "Organization", name: "Framerate Lab", url: SITE }, mainEntityOfPage: SITE + path, image: SITE + "og.png" },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Framerate Lab", item: SITE },
      { "@type": "ListItem", position: 2, name: "Game guides", item: SITE + "#games" },
      { "@type": "ListItem", position: 3, name: g.name, item: SITE + path } ] }
  ];
  const rows = g.rows.map((r) => `<tr><td>${r[0]}${r[3] === "nvidia" ? ' <span class="chip">NVIDIA only</span>' : ""}</td><td class="set">${txt(r[1])}</td><td>${txt(r[2])}</td></tr>`).join("\n            ");
  const html = `${head({ title, desc, path, base, jsonld: ld })}
${header(base)}
<main id="main">
  <section class="hero game-hero" aria-labelledby="g-title">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="${base}">Framerate Lab</a><span aria-hidden="true">/</span><a href="${base}#games">Game guides</a><span aria-hidden="true">/</span><span>${esc(g.name)}</span></nav>
      <span class="eyebrow">${esc(g.genre)} · Settings guide</span>
      <h1 id="g-title">${esc(g.name)} best settings <em>for FPS and low input lag</em></h1>
      <p class="lede">${g.intro}</p>
      <div class="meta-row"><span>Reviewed <b>${reviewedText}</b></span><span><b>${boundText}</b></span><span>In game: <b>${esc(g.where)}</b></span></div>
    </div>
  </section>

  <div class="section wrap">
    <div class="article">
      <div class="article-main">
        <section aria-labelledby="rec">
          <h2 id="rec">Recommended settings</h2>
          <p class="fine" style="margin-bottom:14px">${g.summary} These are starting points for most PCs; <a href="${base}?game=${g.id}#games">personalise them</a> to see values for your graphics card, VRAM and monitor.</p>
          <div class="table-wrap game-table">
            <table>
              <thead><tr><th>Setting</th><th>Set to</th><th>Why</th></tr></thead>
              <tbody>
            ${rows}
              </tbody>
            </table>
          </div>
        </section>
        <section aria-labelledby="first">
          <h2 id="first">Before you change anything</h2>
          <div class="panel" style="box-shadow:none">
            <ol style="margin:0;padding-left:1.2em;display:grid;gap:8px">
              <li>Turn on an FPS and frame-time overlay: the NVIDIA app, AMD Adrenalin or MSI Afterburner with RTSS.</li>
              <li>Play the same busy section for a minute and note the average FPS, the 1% low and GPU usage.</li>
              <li>If GPU usage stays below about 90% while FPS is low, the CPU is the limit. Graphics settings will barely help; RAM speed (XMP/EXPO), background apps and a frame cap will.</li>
              <li>Change one setting at a time and compare against your first run.</li>
            </ol>
          </div>
        </section>
        <section aria-labelledby="faq">
          <h2 id="faq">Common questions</h2>
          <div class="faq">
            ${g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n            ")}
          </div>
        </section>
      </div>
      <aside class="aside-card" style="display:grid;gap:16px">
        <div class="panel">
          <span class="eyebrow">Make it specific</span>
          <h3>Settings for your exact PC</h3>
          <p class="fine">Add or detect your graphics card, VRAM and monitor, and these values update to match. It runs in your browser; nothing is uploaded.</p>
          <a class="btn primary" href="${base}?game=${g.id}#hardware">Personalise this guide <span aria-hidden="true">→</span></a>
        </div>
        <div class="panel">
          <span class="label">More game guides</span>
          <div class="other-games">${others.map((o) => `<a href="${base}games/${o.slug}/"><span>${esc(o.name)}</span><span aria-hidden="true">→</span></a>`).join("")}</div>
        </div>
        <p class="fine">Spotted a setting that's moved or renamed? <a href="${issueUrl(`Correction: ${g.name} guide`)}">Report it on GitHub</a>.</p>
      </aside>
    </div>
  </div>
${standards()}
</main>
${footer(base)}
</body>
</html>
`;
  mkdirSync(out(path), { recursive: true });
  writeFileSync(out(path + "index.html"), html);
}


// ---------- laptop brand pages ----------
for (const l of LAPTOPS) {
  const base = "../../";
  const path = `laptops/${l.slug}/`;
  const title = `${l.name} gaming laptop settings: performance mode, MUX switch and battery`;
  const desc = `Where ${l.app} hides the performance modes, graphics (MUX) switch, battery charge limit and fan controls on ${l.lines} laptops, and what to pick for FPS, quiet or battery life.`;
  const faq = [
    [`Which performance mode should I use for gaming on ${/^(A|E|I|O|U|MSI|HP)/.test(l.short) ? "an" : "a"} ${l.short} laptop?`, `Plugged in, use ${l.perf.fps} in ${l.app} (${strip(l.perf.where)}). For lower noise, ${l.perf.quiet} with a frame cap is usually only a little slower. On battery, use ${l.perf.battery}.`],
    [`How do I switch to the dedicated GPU only (MUX switch)?`, `Open ${strip(l.gpu.where)} and choose ${l.gpu.dgpu}. ${l.gpu.note} Switch back to ${l.gpu.hybrid} for better battery life.`],
    [`How do I stop my ${l.short} laptop charging to 100%?`, `Look in ${strip(l.battery.where)} for ${l.battery.setting}. It helps the battery last longer if the laptop is plugged in most of the time.`]
  ];
  const others = LAPTOPS.filter((o) => o.id !== l.id);
  const ld = [
    { "@context": "https://schema.org", "@type": "Article", headline: title, description: desc, dateModified: REVIEWED, author: { "@type": "Organization", name: "Framerate Lab", url: SITE }, publisher: { "@type": "Organization", name: "Framerate Lab", url: SITE }, mainEntityOfPage: SITE + path, image: SITE + "og.png" },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Framerate Lab", item: SITE },
      { "@type": "ListItem", position: 2, name: "Laptop guides", item: SITE + "#laptops" },
      { "@type": "ListItem", position: 3, name: l.name, item: SITE + path } ] }
  ];
  const ref = [
    ["Performance mode", l.perf.where, l.perf.modes],
    ["Graphics mode (MUX)", l.gpu.where, l.gpu.modes],
    ["Battery charge limit", l.battery.where, l.battery.setting],
    ["Fans", l.app, l.fans],
    ["Shortcut", "Keyboard", l.keys]
  ];
  const prio = [
    ["Max FPS", "Plugged in", l.perf.fps, l.gpu.dgpu, "Frame cap just below refresh; game on a hard surface"],
    ["Cool & quiet", "Plugged in", l.perf.quiet, l.gpu.hybrid, "Frame cap well below refresh (e.g. 90 on 144 Hz)"],
    ["Battery", "Unplugged", l.perf.battery, l.gpu.eco || l.gpu.hybrid, "60 Hz display, 30–60 FPS cap, upscaling on Performance"]
  ];
  const html = `${head({ title, desc, path, base, jsonld: ld })}
${header(base)}
<main id="main">
  <section class="hero game-hero" aria-labelledby="l-title">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="${base}">Framerate Lab</a><span aria-hidden="true">/</span><a href="${base}#laptops">Laptop guides</a><span aria-hidden="true">/</span><span>${esc(l.name)}</span></nav>
      <span class="eyebrow">Laptop guide · ${esc(l.lines)}</span>
      <h1 id="l-title">${esc(l.name)} gaming laptops: <em>where every setting lives</em></h1>
      <p class="lede">${esc(l.appNote)} Here's where to find the settings that matter for games, and what to choose.</p>
      <div class="meta-row"><span>Reviewed <b>${reviewedText}</b></span><span>App: <b>${esc(l.app)}</b></span></div>
    </div>
  </section>

  <div class="section wrap">
    <div class="article">
      <div class="article-main">
        <section aria-labelledby="ref">
          <h2 id="ref">Quick reference</h2>
          <div class="table-wrap game-table">
            <table>
              <thead><tr><th>Setting</th><th>Where to find it</th><th>Options</th></tr></thead>
              <tbody>
            ${ref.map((r) => `<tr><td>${r[0]}</td><td class="set">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("\n            ")}
              </tbody>
            </table>
          </div>
        </section>
        <section aria-labelledby="prio">
          <h2 id="prio">What to choose</h2>
          <div class="priority-grid">
            ${prio.map((p) => `<div class="priority"><h3>${p[0]}</h3><dl><dt>Power</dt><dd>${p[1]}</dd><dt>Performance mode</dt><dd>${esc(p[2])}</dd><dt>Graphics mode</dt><dd>${esc(p[3])}</dd><dt>Also</dt><dd style="font-weight:400">${esc(p[4])}</dd></dl></div>`).join("\n            ")}
          </div>
        </section>
        <section aria-labelledby="tips">
          <h2 id="tips">${esc(l.short)}-specific tips</h2>
          <ul class="tips">${l.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          <p class="fine" style="margin-top:14px">Menu names vary between models and app versions. ${esc(l.gpu.note)}</p>
        </section>
        <section aria-labelledby="faq">
          <h2 id="faq">Common questions</h2>
          <div class="faq">
            ${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n            ")}
          </div>
        </section>
      </div>
      <aside class="aside-card" style="display:grid;gap:16px">
        <div class="panel">
          <span class="eyebrow">Full tune-up</span>
          <h3>Your ${esc(l.short)} laptop, step by step</h3>
          <p class="fine">Get a checklist with these menu paths built in, plus driver, Windows and game settings for your graphics card.</p>
          <a class="btn primary" href="${base}?brand=${l.id}#hardware">Start my checklist <span aria-hidden="true">→</span></a>
        </div>
        <div class="panel">
          <span class="label">Other laptop brands</span>
          <div class="other-games">${others.map((o) => `<a href="${base}laptops/${o.slug}/"><span>${esc(o.name)}</span><span aria-hidden="true">→</span></a>`).join("")}</div>
        </div>
        <p class="fine">Menu moved on your model? <a href="${issueUrl(`Correction: ${l.name} guide`)}">Report it on GitHub</a>.</p>
      </aside>
    </div>
  </div>
${standards()}
</main>
${footer(base)}
</body>
</html>
`;
  mkdirSync(out(path), { recursive: true });
  writeFileSync(out(path + "index.html"), html);
}


// ---------- motherboard pages ----------
for (const b of BOARDS) {
  const base = "../../";
  const path = `motherboards/${b.slug}/`;
  const title = `${b.name} motherboard BIOS settings for gaming: XMP/EXPO, Resizable BAR and fans`;
  const desc = `Where ${b.name}'s ${b.bios} keeps XMP/EXPO, Resizable BAR, CSM, fan curves, Intel default power settings and BIOS updates on ${b.lines} boards.`;
  const first = (t) => t.split(/(?<=\.)\s/)[0];
  const faq = [
    [`How do I enable XMP or EXPO on ${b.name === "ASUS" || b.name === "MSI" ? "an" : "a"} ${b.name} motherboard?`, `${b.enter} Then: ${b.xmp} Save with F10 and restart. The first boot can take a minute while the memory trains.`],
    [`How do I turn on Resizable BAR on ${b.name === "ASUS" || b.name === "MSI" ? "an" : "a"} ${b.name} board?`, `Turn off CSM first (${b.csm.replace(/\.$/, "")}), then ${b.rebar.charAt(0).toLowerCase() + b.rebar.slice(1)} Windows must be installed in UEFI mode on a GPT drive.`],
    [`How do I update the BIOS on ${b.name === "ASUS" || b.name === "MSI" ? "an" : "a"} ${b.name} motherboard?`, `Download the file for your exact board model and revision from ${b.name}'s support site, copy it to a USB stick, then use ${first(b.flash).replace(/\.$/, "")}. Don't turn the PC off while it flashes. Your settings reset afterwards.`]
  ];
  const ld = [
    { "@context": "https://schema.org", "@type": "Article", headline: title, description: desc, dateModified: REVIEWED, author: { "@type": "Organization", name: "Framerate Lab", url: SITE }, publisher: { "@type": "Organization", name: "Framerate Lab", url: SITE }, mainEntityOfPage: SITE + path, image: SITE + "og.png" },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Framerate Lab", item: SITE },
      { "@type": "ListItem", position: 2, name: "Motherboard guides", item: SITE + "#boards" },
      { "@type": "ListItem", position: 3, name: b.name, item: SITE + path } ] }
  ];
  const ref = [
    ["Enter the BIOS", b.enter, "Changes only apply after you save (usually F10) and restart."],
    ["XMP / EXPO", b.xmp, "Runs your RAM at its rated speed instead of the slow default. Start with Profile 1."],
    ["Resizable BAR", b.rebar, "Lets the CPU access all of the graphics card's memory. Essential for Intel Arc; helps many games on RTX 30+ and RX 6000+."],
    ["CSM (must be off)", b.csm, "Resizable BAR needs UEFI boot with CSM disabled."],
    ["Fan curves", b.fans, "Keep fans quiet at low temperatures and ramp from about 60 °C."],
    ["Intel 13th/14th gen power", b.intel, "Intel's default settings plus the latest microcode prevent the instability these CPUs can suffer."],
    ["BIOS update", b.flash, "Use your exact model's file. Settings reset afterwards."]
  ];
  const others = BOARDS.filter((o) => o.id !== b.id);
  const html = `${head({ title, desc, path, base, jsonld: ld })}
${header(base)}
<main id="main">
  <section class="hero game-hero" aria-labelledby="b-title">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="${base}">Framerate Lab</a><span aria-hidden="true">/</span><a href="${base}#boards">Motherboard guides</a><span aria-hidden="true">/</span><span>${esc(b.name)}</span></nav>
      <span class="eyebrow">Motherboard guide · ${esc(b.lines)}</span>
      <h1 id="b-title">${esc(b.name)} BIOS settings <em>for gaming</em></h1>
      <p class="lede">Where ${esc(b.name)}'s ${esc(b.bios)} keeps the settings that matter for games: memory speed, Resizable BAR, fans and updates. Menu names vary between boards and BIOS versions, so use these as a map.</p>
      <div class="meta-row"><span>Reviewed <b>${reviewedText}</b></span><span>BIOS: <b>${esc(b.bios)}</b></span></div>
    </div>
  </section>

  <div class="section wrap">
    <div class="article">
      <div class="article-main">
        <section aria-labelledby="ref">
          <h2 id="ref">Where everything is</h2>
          <div class="table-wrap game-table">
            <table>
              <thead><tr><th>Setting</th><th>Where to find it</th><th>Why it matters</th></tr></thead>
              <tbody>
            ${ref.map((r) => `<tr><td>${r[0]}</td><td class="set">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("\n            ")}
              </tbody>
            </table>
          </div>
        </section>
        <section aria-labelledby="safe">
          <h2 id="safe">Before you start</h2>
          <div class="panel" style="box-shadow:none">
            <ol style="margin:0;padding-left:1.2em;display:grid;gap:8px">
              <li>Take a photo of any screen you change, so you can put it back.</li>
              <li>Change one thing at a time, save, and check Windows starts and games run normally.</li>
              <li>If the PC won't start after a change, wait: most boards retry with safe settings after a few attempts. If not, clear CMOS using your manual's steps.</li>
              <li>Run a stress test (OCCT or 3DMark) after enabling XMP/EXPO.</li>
            </ol>
          </div>
        </section>
        <section aria-labelledby="tips">
          <h2 id="tips">${esc(b.name)}-specific tips</h2>
          <ul class="tips">${b.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        </section>
        <section aria-labelledby="faq">
          <h2 id="faq">Common questions</h2>
          <div class="faq">
            ${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n            ")}
          </div>
        </section>
      </div>
      <aside class="aside-card" style="display:grid;gap:16px">
        <div class="panel">
          <span class="eyebrow">Full tune-up</span>
          <h3>Your desktop, step by step</h3>
          <p class="fine">Get a checklist for your exact graphics card, processor and RAM, including which of these BIOS settings you still need.</p>
          <a class="btn primary" href="${base}#hardware">Start my checklist <span aria-hidden="true">→</span></a>
        </div>
        <div class="panel">
          <span class="label">Other motherboard brands</span>
          <div class="other-games">${others.map((o) => `<a href="${base}motherboards/${o.slug}/"><span>${esc(o.name)}</span><span aria-hidden="true">→</span></a>`).join("")}</div>
        </div>
        <p class="fine">Menu different on your board? <a href="${issueUrl(`Correction: ${b.name} motherboard guide`)}">Report it on GitHub</a>.</p>
      </aside>
    </div>
  </div>
${standards()}
</main>
${footer(base)}
</body>
</html>
`;
  mkdirSync(out(path), { recursive: true });
  writeFileSync(out(path + "index.html"), html);
}

// ---------- 404 ----------
writeFileSync(out("404.html"), `${head({ title: "Page not found · Framerate Lab", desc: "This page doesn't exist.", path: "404.html", base: "/framerate-lab/" })}
${header("/framerate-lab/")}
<main id="main">
  <section class="hero game-hero"><div class="wrap">
    <span class="eyebrow">404</span>
    <h1>This page dropped a frame.</h1>
    <p class="lede">It may have moved. Start from the tune-up checklist or pick a game guide below.</p>
    <div class="cta-row"><a class="btn-lg primary" href="/framerate-lab/">Go to Framerate Lab</a></div>
  </div></section>
</main>
${footer("/framerate-lab/")}
</body>
</html>
`);

// ---------- sitemap ----------
const urls = ["", ...GAMES.map((g) => `games/${g.slug}/`), ...LAPTOPS.map((l) => `laptops/${l.slug}/`), ...BOARDS.map((b) => `motherboards/${b.slug}/`)];
writeFileSync(out("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${REVIEWED}</lastmod></url>`).join("\n")}
</urlset>
`);
console.log(`Built index + ${GAMES.length} game pages + ${LAPTOPS.length} laptop pages + ${BOARDS.length} motherboard pages + 404 + sitemap (reviewed ${REVIEWED})`);
