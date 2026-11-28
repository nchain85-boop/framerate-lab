# Framerate Lab

A free site that helps people tune their gaming laptop or desktop. Visitors enter their specs (or detect them in the browser), pick a priority (max FPS, cool and quiet, or battery), and get a checklist of Windows, driver, BIOS and in-game changes for their exact hardware, plus settings guides for popular games.

Live site: https://nchain85-boop.github.io/framerate-lab/

## Layout

| Path | What it is |
| --- | --- |
| `src/page.html` | The page itself: markup, styles and script in one file. Edit this. |
| `scripts/build.mjs` | Wraps `src/page.html` in a full HTML document with SEO and social tags. |
| `docs/` | The built site that GitHub Pages serves. Don't edit `docs/index.html` by hand. |

## Making a change

```sh
# edit src/page.html, then:
node scripts/build.mjs
git add -A && git commit -m "Describe the change" && git push
```

GitHub Pages republishes within a minute or two of a push.

## Privacy

Everything runs in the visitor's browser. Hardware detection, specs and checklist progress are stored in `localStorage` and never sent anywhere. There is no analytics or tracking.
