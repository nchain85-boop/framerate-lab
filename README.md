# Framerate Lab

A free site that helps people tune their gaming laptop or desktop. Visitors enter their specs (or detect them in the browser), pick a priority (max FPS, cool and quiet, or battery), and get a checklist of Windows, driver, BIOS and in-game changes for their exact hardware, plus settings guides for popular games.

Live site: https://nchain85-boop.github.io/framerate-lab/

## Layout

| Path | What it is |
| --- | --- |
| `src/data.js` | All content: checklist items, the GPU/CPU database, game guides and the reviewed date (`REVIEWED`). Most edits happen here. |
| `src/page.html` | Main page markup and the interactive script (checklist, hardware panel, upgrade advisor, copy as text). |
| `src/tools.js` | Step 4 test tools: HWiNFO throttling check and before/after benchmark comparison. Files are parsed in the browser. |
| `src/styles.css` | Shared styles for every page. |
| `src/static/` | Files copied to the site unchanged: favicon, social preview image, robots.txt, Google Search Console verification file. |
| `scripts/build.mjs` | Builds `docs/`: the main page, game, laptop and motherboard pages (with FAQ and article structured data), 404 and sitemap. |
| `docs/` | The built site GitHub Pages serves. Don't edit it by hand; rebuild instead. |

Visitors can request guides and report corrections through the issue forms in `.github/ISSUE_TEMPLATE`.

To add a game, add an entry to `GAMES` in `src/data.js` and rebuild. Its page, footer link and sitemap entry are generated automatically. When you review the guides, update `REVIEWED`.

## Making a change

```sh
# edit files in src/, then:
node scripts/build.mjs
git add -A && git commit -m "Describe the change" && git push
```

GitHub Pages republishes within a minute or two of a push.

## Privacy

Everything runs in the visitor's browser. Hardware detection, specs and checklist progress are stored in `localStorage`, and log and benchmark files are read locally. Nothing is sent anywhere. There is no analytics or tracking.
