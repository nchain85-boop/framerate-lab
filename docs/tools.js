/* Framerate Lab test tools: HWiNFO throttling check and frame-time benchmark comparison.
   Everything is parsed in the browser; files are never uploaded. */
(function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (n, d = 0) => (n == null || !isFinite(n) ? "–" : n.toFixed(d));
  const median = (a) => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);

  // ---------- file reading ----------
  function readFile(file) {
    return file.arrayBuffer().then((buf) => {
      let text = new TextDecoder("utf-8").decode(buf);
      if (text.includes("�")) text = new TextDecoder("windows-1252").decode(buf); // HWiNFO often writes ANSI
      return text.replace(/^﻿/, "");
    });
  }

  function splitLine(line, d) {
    const out = []; let cur = "", q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === d) { out.push(cur); cur = ""; }
      else cur += c;
    }
    out.push(cur);
    return out.map((v) => v.trim());
  }

  function parseTable(text, headerTest) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    let hi = 0;
    if (headerTest) { hi = lines.findIndex((l) => headerTest.test(l)); if (hi < 0) return null; }
    const first = lines[hi];
    const d = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : (first.includes("\t") && !first.includes(",") ? "\t" : ",");
    const headers = splitLine(first, d);
    const rows = [];
    for (let i = hi + 1; i < lines.length; i++) rows.push(splitLine(lines[i], d));
    return { headers, rows, decimalComma: d === ";" };
  }
  const num = (v, dc) => { if (v == null || v === "") return NaN; return parseFloat(dc ? v.replace(",", ".") : v); };
  const yes = (v) => /^(yes|1|true)$/i.test(v || "");

  // ==========================================================
  // Throttling check (HWiNFO CSV log)
  // ==========================================================
  const COLS = {
    cpuTemp: [/^cpu package \[/i, /cpu \(tctl\/tdie\)/i, /^core max \[/i, /cpu die \(average\)/i, /^cpu \[°?c\]/i],
    cpuClk: [/average effective clock/i, /core clocks \(avg\)/i, /^core 0 clock/i],
    cpuPower: [/cpu package power/i, /^cpu ppt \[w\]/i],
    gpuTemp: [/^gpu temperature \[/i, /^gpu \[°?c\]/i],
    gpuHot: [/gpu hot ?spot temperature/i, /gpu junction temperature/i],
    gpuClk: [/^gpu clock \[mhz\]/i, /^gpu core clock/i],
    gpuLoad: [/gpu core load/i, /gpu utili[sz]ation/i, /^gpu load/i],
    gpuPower: [/^gpu power \[w\]/i, /total board power/i, /gpu asic power/i, /gpu power \(total\)/i]
  };
  function findCol(headers, pats) { for (const p of pats) { const i = headers.findIndex((h) => p.test(h)); if (i >= 0) return i; } return -1; }
  function findAll(headers, test) { const out = []; headers.forEach((h, i) => { if (test(h)) out.push(i); }); return out; }

  function analyseHwinfo(text, device) {
    const t = parseTable(text, /(^|[,;"])\s*"?(date|time)"?\s*[,;]/i) || parseTable(text);
    if (!t || t.headers.length < 3) throw new Error("This doesn't look like a HWiNFO CSV log.");
    const H = t.headers, dc = t.decimalComma;
    const ti = H.findIndex((h) => /^time$/i.test(h));
    const c = {}; for (const k in COLS) c[k] = findCol(H, COLS[k]);
    const isGpu = (h) => /gpu|performance limit/i.test(h);
    const cpuTherm = findAll(H, (h) => !isGpu(h) && /(thermal throttling|prochot|thermal limit|thermal event)/i.test(h));
    const cpuPowLim = findAll(H, (h) => !isGpu(h) && /(power limit exceeded|pl1|pl2|rapl|edp limit|ppt limit|tdc limit|current limit)/i.test(h));
    const gpuTherm = findAll(H, (h) => /performance limit - thermal|gpu thermal limit/i.test(h));
    const gpuPow = findAll(H, (h) => /performance limit - power/i.test(h));
    if (c.cpuTemp < 0 && c.gpuTemp < 0 && !cpuTherm.length && !gpuTherm.length)
      throw new Error("We couldn't find temperature or throttling columns. In HWiNFO, open Sensors-only mode, start logging, play for 10–15 minutes, stop logging and upload that CSV file.");

    // keep data rows only (HWiNFO repeats the header and sensor names at the end)
    const rows = t.rows.filter((r) => r.length >= H.length - 2 && (ti < 0 || /^\d{1,2}:\d{2}/.test(r[ti] || "")));
    if (rows.length < 10) throw new Error("The log is too short. Record at least a few minutes of gameplay.");
    let last = null, offset = 0;
    const secs = rows.map((r, i) => {
      if (ti < 0) return i * 2;
      const m = (r[ti] || "").match(/(\d+):(\d+):(\d+(?:[.,]\d+)?)/);
      if (!m) return i * 2;
      let s = +m[1] * 3600 + +m[2] * 60 + parseFloat(m[3].replace(",", "."));
      if (last != null && s + offset < last - 3600) offset += 86400; // midnight wrap
      last = s + offset; return last;
    });
    const t0 = secs[0];
    const T = secs.map((s) => s - t0);
    const col = (i) => (i < 0 ? null : rows.map((r) => num(r[i], dc)));
    const flag = (idx) => rows.map((r) => idx.some((i) => { const v = r[i]; return yes(v) || (/\[%\]/.test(H[i]) && num(v, dc) >= 98); }));
    const D = {
      t: T, cpuTemp: col(c.cpuTemp), gpuTemp: col(c.gpuTemp), gpuHot: col(c.gpuHot),
      cpuClk: col(c.cpuClk), gpuClk: col(c.gpuClk), gpuLoad: col(c.gpuLoad),
      cpuTh: cpuTherm.length ? flag(cpuTherm) : null, gpuTh: gpuTherm.length ? flag(gpuTherm) : null,
      cpuPl: cpuPowLim.length ? flag(cpuPowLim) : null, gpuPl: gpuPow.length ? flag(gpuPow) : null
    };
    return summarise(D, device, { found: Object.keys(c).filter((k) => c[k] >= 0), flags: cpuTherm.length + gpuTherm.length });
  }

  const LIMITS = {
    cpu: { desktop: [80, 95], laptop: [85, 98] },
    gpu: [75, 87], hot: [90, 100]
  };
  function level(v, [ok, bad]) { return v == null || !isFinite(v) ? null : v < ok ? "ok" : v < bad ? "warn" : "bad"; }

  function summarise(D, device, meta) {
    const n = D.t.length, dur = D.t[n - 1];
    const pct = (arr) => (arr ? (100 * arr.filter(Boolean).length) / n : 0);
    const firstAt = (arr) => { if (!arr) return null; const i = arr.findIndex(Boolean); return i < 0 ? null : D.t[i]; };
    const valid = (a) => (a ? a.filter((v) => isFinite(v)) : []);
    const peak = (a) => { const v = valid(a); return v.length ? Math.max(...v) : null; };
    const avgOf = (a) => { const v = valid(a); return v.length ? mean(v) : null; };
    // under-load samples: GPU busy if we know, otherwise everything after the first minute
    const loaded = D.gpuLoad ? D.gpuLoad.map((v) => v >= 60) : D.t.map((s) => s > 60);
    const clockDrop = (a) => {
      if (!a) return null;
      const idx = a.map((v, i) => (loaded[i] && isFinite(v) && v > 0 ? i : -1)).filter((i) => i >= 0);
      if (idx.length < 20) return null;
      const early = idx.slice(0, Math.max(5, Math.floor(idx.length * 0.15))).map((i) => a[i]);
      const late = idx.slice(Math.floor(idx.length * 0.5)).map((i) => a[i]);
      const e = median(early), l = median(late);
      return { early: e, late: l, drop: e > 0 ? (100 * (e - l)) / e : 0 };
    };
    const hotGap = D.gpuHot && D.gpuTemp ? Math.max(...D.gpuHot.map((h, i) => h - D.gpuTemp[i]).filter(isFinite)) : null;
    const R = {
      n, dur, device,
      cpu: { peak: peak(D.cpuTemp), avg: avgOf(D.cpuTemp), th: pct(D.cpuTh), thAt: firstAt(D.cpuTh), pl: pct(D.cpuPl), clk: clockDrop(D.cpuClk), hasFlags: !!D.cpuTh },
      gpu: { peak: peak(D.gpuTemp), avg: avgOf(D.gpuTemp), hot: peak(D.gpuHot), gap: hotGap, th: pct(D.gpuTh), thAt: firstAt(D.gpuTh), pl: pct(D.gpuPl), clk: clockDrop(D.gpuClk), hasFlags: !!D.gpuTh },
      D, meta
    };
    R.cpu.level = level(R.cpu.peak, LIMITS.cpu[device] || LIMITS.cpu.laptop);
    R.gpu.level = level(R.gpu.peak, LIMITS.gpu);
    R.gpu.hotLevel = level(R.gpu.hot, LIMITS.hot);
    return R;
  }

  const mmss = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  function verdict(R) {
    const thermal = R.cpu.th >= 2 || R.gpu.th >= 2;
    const veryHot = R.cpu.level === "bad" || R.gpu.level === "bad" || R.gpu.hotLevel === "bad";
    const drops = [R.cpu.clk, R.gpu.clk].filter((c) => c && c.drop >= 10);
    const power = R.cpu.pl >= 20 || R.gpu.pl >= 20;
    if (thermal) {
      const who = [R.cpu.th >= 2 ? "CPU" : null, R.gpu.th >= 2 ? "GPU" : null].filter(Boolean).join(" and ");
      const at = Math.min(...[R.cpu.th >= 2 ? R.cpu.thAt : Infinity, R.gpu.th >= 2 ? R.gpu.thAt : Infinity]);
      return { state: "bad", title: "Thermal throttling found", text: `Your ${who} hit its temperature limit and slowed down, starting about ${mmss(at)} into the log. Cooling is holding this machine back.` };
    }
    if (veryHot) return { state: "warn", title: "Running very hot", text: "No throttling flags were recorded, but temperatures reached the range where throttling usually starts. There's little headroom left." };
    if (drops.length) return { state: "warn", title: "Clocks dropping under load", text: `Clock speeds fell by ${fmt(Math.max(...drops.map((d) => d.drop)))}% as the session went on. That usually means the machine is settling to a power or heat limit.` };
    if (power) return { state: "info", title: "Power-limited, which is normal", text: "The CPU or GPU often reached its power limit. That's how modern hardware is designed to run, especially laptops, and isn't a fault." };
    return { state: "ok", title: "No throttling found", text: "Temperatures stayed in a healthy range and clocks held steady. If performance still feels low, the cause is elsewhere: see your checklist." };
  }

  function advice(R) {
    const out = [];
    const laptop = R.device === "laptop";
    if (R.cpu.th >= 2 || R.gpu.th >= 2 || R.cpu.level === "bad" || R.gpu.level === "bad") {
      if (laptop) {
        out.push("Game on a hard, flat surface and lift the back of the laptop slightly. Clean the vents with short bursts of compressed air.");
        out.push(`Try the Balanced or quiet performance mode with a frame cap. You often lose very little FPS and much of the heat. <a href="#brands">Find the mode in your laptop's app</a>.`);
      } else {
        out.push("Check case airflow: front intake, rear and top exhaust, clean dust filters. Confirm the CPU cooler is mounted firmly and its fan is running.");
        out.push(`Set a smoother, stronger fan curve in the BIOS. <a href="#brands">Menu paths by motherboard brand</a>.`);
      }
      out.push(`Cap your frame rate just below your refresh rate (see <a href="#frame-budget">Frame budget</a>), and consider a GPU undervolt (in the checklist's Advanced items).`);
    }
    if (R.gpu.gap != null && R.gpu.gap > 25) out.push(`The GPU hotspot ran ${fmt(R.gpu.gap)} °C above the core temperature. A gap over 25 °C can mean poor thermal paste contact; if the card is out of warranty, a repaste usually fixes it.`);
    if (R.cpu.level === "bad" && !laptop) out.push("On Intel 13th or 14th gen, make sure the BIOS uses Intel's default power settings (see your checklist).");
    if (!out.length) out.push(`Nothing to fix here. Work through <a href="#checklist">your checklist</a> for settings that raise FPS.`);
    return out;
  }

  function lineChart(series, opts) {
    const W = 720, H = 230, L = 40, R = 12, Tp = 12, B = 26;
    const xs = opts.x, xmax = xs[xs.length - 1] || 1;
    const [ymin, ymax] = opts.y;
    const X = (v) => L + (v / xmax) * (W - L - R), Y = (v) => Tp + (1 - (v - ymin) / (ymax - ymin)) * (H - Tp - B);
    let g = "";
    // throttle bands
    if (opts.bands) {
      let start = null;
      opts.bands.forEach((on, i) => {
        if (on && start == null) start = i;
        if ((!on || i === opts.bands.length - 1) && start != null) {
          const end = on ? i : i - 1;
          g += `<rect class="band-throttle" x="${X(xs[start]).toFixed(1)}" y="${Tp}" width="${Math.max(1.5, X(xs[end]) - X(xs[start])).toFixed(1)}" height="${H - Tp - B}"/>`;
          start = null;
        }
      });
    }
    opts.ticks.forEach((v) => { g += `<line class="cgrid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="caxis" x="${L - 6}" y="${Y(v) + 3}" text-anchor="end">${v}${opts.unit || ""}</text>`; });
    const steps = Math.min(6, Math.max(2, Math.round(xmax / (opts.xstep || 60))));
    for (let k = 0; k <= steps; k++) { const v = (xmax * k) / steps; g += `<text class="caxis" x="${X(v)}" y="${H - 8}" text-anchor="${k === 0 ? "start" : k === steps ? "end" : "middle"}">${opts.xlabel(v)}</text>`; }
    series.forEach((s) => {
      if (!s.data) return;
      const step = Math.max(1, Math.floor(s.data.length / 700));
      let d = "";
      for (let i = 0; i < s.data.length; i += step) { const v = s.data[i]; if (!isFinite(v)) continue; d += (d ? "L" : "M") + X(xs[i]).toFixed(1) + " " + Y(Math.max(ymin, Math.min(ymax, v))).toFixed(1); }
      g += `<path class="cline ${s.cls}" d="${d}"/>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label)}">${g}</svg>`;
  }

  function renderThrottle(R, el, sourceLabel) {
    const v = verdict(R);
    const tempCell = (name, part, lim) => `<div><span class="label">${name}</span><b class="lvl-${part.level || "na"}">${fmt(part.peak)} °C</b><span>peak · avg ${fmt(part.avg)} °C${lim ? " · " + lim : ""}</span></div>`;
    const clk = (c) => (c ? `${fmt(c.early)} → ${fmt(c.late)} MHz` : "–");
    const cells = [];
    if (R.cpu.peak != null) cells.push(tempCell("CPU temperature", R.cpu, R.device === "laptop" ? "laptop limits" : "desktop limits"));
    if (R.gpu.peak != null) cells.push(tempCell("GPU temperature", R.gpu, R.gpu.hot != null ? "hotspot " + fmt(R.gpu.hot) + " °C" : ""));
    cells.push(`<div><span class="label">Thermal throttling</span><b class="lvl-${R.cpu.th >= 2 || R.gpu.th >= 2 ? "bad" : "ok"}">${R.cpu.hasFlags || R.gpu.hasFlags ? fmt(Math.max(R.cpu.th, R.gpu.th)) + "% of time" : "Not logged"}</b><span>CPU ${fmt(R.cpu.th)}% · GPU ${fmt(R.gpu.th)}%</span></div>`);
    cells.push(`<div><span class="label">Clock speed under load</span><b>${R.gpu.clk ? "GPU " + clk(R.gpu.clk) : R.cpu.clk ? "CPU " + clk(R.cpu.clk) : "–"}</b><span>${R.cpu.clk && R.gpu.clk ? "CPU " + clk(R.cpu.clk) : "start of session → second half"}</span></div>`);
    const chart = lineChart(
      [{ data: R.D.cpuTemp, cls: "s-cpu" }, { data: R.D.gpuTemp, cls: "s-gpu" }],
      { x: R.D.t, y: [30, 105], ticks: [40, 60, 80, 100], unit: "°", xlabel: (s) => mmss(s), xstep: 120,
        bands: R.D.cpuTh || R.D.gpuTh ? R.D.t.map((_, i) => (R.D.cpuTh && R.D.cpuTh[i]) || (R.D.gpuTh && R.D.gpuTh[i])) : null,
        label: "CPU and GPU temperature over the session, with throttling periods shaded" }
    );
    el.innerHTML = `
      <div class="verdict-card ${v.state}"><span class="label">${esc(sourceLabel)}</span><h3>${v.title}</h3><p>${v.text}</p></div>
      <div class="readout result-cells">${cells.join("")}</div>
      <figure class="chart-card"><figcaption class="chart-legend"><span><i class="sw s-cpu"></i>CPU</span><span><i class="sw s-gpu"></i>GPU</span>${R.D.cpuTh || R.D.gpuTh ? '<span><i class="sw band"></i>Thermal throttling</span>' : ""}<span class="fine">${mmss(R.dur)} · ${R.n} samples</span></figcaption>${chart}</figure>
      <div class="advice"><h4>What to do</h4><ul>${advice(R).map((a) => `<li>${a}</li>`).join("")}</ul></div>`;
  }

  // sample: gaming laptop that starts throttling after ~9 minutes
  function sampleHwinfo() {
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const head = ["Date", "Time", "Core Clocks (avg) [MHz]", "CPU Package [°C]", "CPU Package Power [W]", "Package/Ring Thermal Throttling [Yes/No]", "Power Limit Exceeded [Yes/No]", "GPU Temperature [°C]", "GPU Hot Spot Temperature [°C]", "GPU Clock [MHz]", "GPU Core Load [%]", "GPU Power [W]", "Performance Limit - Power [Yes/No]", "Performance Limit - Thermal [Yes/No]"];
    const lines = [head.join(",")];
    for (let i = 0; i < 600; i++) {
      const s = i * 2, m = s / 60;
      const heat = Math.min(1, m / 8);
      let cpuT = 62 + 34 * heat + (rnd() - 0.5) * 4;
      const th = m > 9 && cpuT > 94 && rnd() > 0.35;
      if (th) cpuT = Math.min(cpuT + 2, 100);
      const clk = (m < 9 ? 4250 - heat * 150 : 3650) + (rnd() - 0.5) * 120 - (th ? 250 : 0);
      const gpuT = 66 + 18 * heat + (rnd() - 0.5) * 2;
      const gclk = (m < 9 ? 2100 - heat * 60 : 1935) + (rnd() - 0.5) * 30;
      const t = `${String(14 + Math.floor((32 + m) / 60)).padStart(2, "0")}:${String(Math.floor(32 + m) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}.000`;
      lines.push(["28.11.2026", t, clk.toFixed(1), cpuT.toFixed(1), (m < 9 ? 54 : 45).toFixed(3), th ? "Yes" : "No", rnd() > 0.6 ? "Yes" : "No", gpuT.toFixed(1), (gpuT + 12 + rnd() * 2).toFixed(1), gclk.toFixed(1), (94 + rnd() * 5).toFixed(1), (113 + rnd() * 4).toFixed(3), rnd() > 0.3 ? "Yes" : "No", "No"].join(","));
    }
    lines.push(head.join(","));
    return lines.join("\r\n");
  }

  // ==========================================================
  // Benchmark comparison (CapFrameX / PresentMon / FrameView)
  // ==========================================================
  function parseFrametimes(text) {
    const tr = text.trim();
    if (tr.startsWith("{") || tr.startsWith("[")) {
      const j = JSON.parse(tr);
      const runs = j.Runs || (Array.isArray(j) ? j : null);
      const cd = runs && runs[0] ? runs[0].CaptureData : j.CaptureData;
      const ft = cd && (cd.MsBetweenPresents || cd.MsBetweenDisplayChange);
      if (!ft) throw new Error("This JSON file has no frame-time data. Export a CapFrameX capture file.");
      return { ft: ft.map(Number), source: "CapFrameX" };
    }
    const t = parseTable(text, /msbetweenpresents|frametime|ms between presents/i);
    if (t) {
      const H = t.headers.map((h) => h.toLowerCase());
      let i = H.findIndex((h) => h === "msbetweenpresents" || h === "ms between presents");
      if (i < 0) i = H.findIndex((h) => h === "frametime" || h === "frame time");
      if (i >= 0) {
        let rows = t.rows;
        const ai = H.findIndex((h) => h === "application" || h === "processname");
        if (ai >= 0) {
          const count = {};
          rows.forEach((r) => { const a = r[ai]; if (a && !/^dwm\.exe$/i.test(a)) count[a] = (count[a] || 0) + 1; });
          const top = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
          if (top) rows = rows.filter((r) => r[ai] === top);
        }
        return { ft: rows.map((r) => num(r[i], t.decimalComma)), source: H.includes("cpubusy") ? "PresentMon" : "PresentMon / FrameView" };
      }
    }
    const nums = tr.split(/[\s,;]+/).map(Number).filter(isFinite);
    if (nums.length > 50) return { ft: nums, source: "frame-time list" };
    throw new Error("No frame times found. Upload a CapFrameX capture (.json or .csv), a PresentMon or FrameView CSV, or a list of frame times in ms.");
  }

  function frameStats(ftRaw) {
    const ft = ftRaw.filter((v) => isFinite(v) && v > 0 && v < 1000);
    if (ft.length < 100) throw new Error("Too few frames. Record at least 30 seconds.");
    const total = ft.reduce((a, b) => a + b, 0);
    const sorted = ft.slice().sort((a, b) => b - a);
    const worst = (p) => mean(sorted.slice(0, Math.max(1, Math.round(ft.length * p))));
    const med = median(ft);
    return { ft, n: ft.length, secs: total / 1000, avg: (1000 * ft.length) / total, low1: 1000 / worst(0.01), low01: 1000 / worst(0.001), stutters: ft.filter((v) => v > 2.5 * med).length, med };
  }

  function renderCompare(A, B, el, isSample) {
    const card = (label, a, b, d, higherBetter, unit) => {
      const delta = a ? (100 * (b - a)) / a : 0;
      const good = higherBetter ? delta > 3 : delta < -3, bad = higherBetter ? delta < -3 : delta > 3;
      const cls = good ? "up" : bad ? "down" : "flat";
      return `<div><span class="label">${label}</span><b>${fmt(a, d)} → ${fmt(b, d)}${unit || ""}</b><span class="delta ${cls}">${delta > 0 ? "+" : ""}${fmt(delta, 1)}%${Math.abs(delta) <= 3 ? " · within run-to-run variation" : good ? " · better" : " · worse"}</span></div>`;
    };
    const dAvg = (100 * (B.avg - A.avg)) / A.avg, dLow = (100 * (B.low1 - A.low1)) / A.low1;
    let summary;
    if (Math.abs(dAvg) <= 3 && Math.abs(dLow) <= 3) summary = { s: "info", t: "No meaningful difference", x: "Both runs are within about 3% of each other, which is normal run-to-run variation. The change didn't make a measurable difference in this scene." };
    else if (dAvg > 3 && dLow > 3) summary = { s: "ok", t: `Faster and smoother: average FPS up ${fmt(dAvg)}%, 1% lows up ${fmt(dLow)}%`, x: "Both the typical frame rate and the slowest frames improved, so the game should run faster and feel steadier." };
    else if (dAvg >= -3 && dLow > 3) summary = { s: "ok", t: `Smoother: 1% lows up ${fmt(dLow)}%`, x: `Average FPS changed by ${dAvg > 0 ? "+" : ""}${fmt(dAvg, 1)}%, and the worst frames improved, so the game should feel steadier.` };
    else if (dAvg > 3 && dLow >= -3) summary = { s: "ok", t: `Faster: average FPS up ${fmt(dAvg)}%`, x: `1% lows changed by ${dLow > 0 ? "+" : ""}${fmt(dLow, 1)}%.` };
    else if (dAvg > 3 && dLow < -3) summary = { s: "warn", t: "Higher average, worse lows", x: "The average went up but the slowest frames got worse, so it may feel less smooth. Check for new stutter sources such as a frame-rate cap that's too high or VRAM running out." };
    else summary = { s: "bad", t: "Slower after the change", x: "Performance dropped. Undo the change, or make sure both runs used the same scene, settings and length." };

    const W = 720, H = 230;
    const bucket = (ft, nb) => { const out = []; const per = ft.length / nb; for (let k = 0; k < nb; k++) { let m = 0; for (let i = Math.floor(k * per); i < Math.floor((k + 1) * per); i++) m = Math.max(m, ft[i]); out.push(m); } return out; };
    const nb = 360, ba = bucket(A.ft, nb), bb = bucket(B.ft, nb);
    const top = Math.min(100, Math.max(20, Math.ceil(Math.max(...ba, ...bb) * 1.1 / 10) * 10));
    const ticks = [8.3, 16.7, 33.3, 50, 100].filter((v) => v <= top);
    if (ticks[ticks.length - 1] < top * 0.8) ticks.push(top);
    const xs = ba.map((_, i) => i);
    const chart = lineChart([{ data: ba, cls: "s-before" }, { data: bb, cls: "s-after" }],
      { x: xs, y: [0, top], ticks, unit: "", xlabel: (v) => Math.round((100 * v) / (nb - 1)) + "%", xstep: 60, label: "Frame times for both runs; spikes are stutters" });

    el.innerHTML = `
      <div class="verdict-card ${summary.s}"><span class="label">${isSample ? "Sample runs" : "Your runs"}</span><h3>${summary.t}</h3><p>${summary.x}</p></div>
      <div class="readout result-cells">
        ${card("Average FPS", A.avg, B.avg, 0, true)}
        ${card("1% low FPS", A.low1, B.low1, 0, true)}
        ${card("0.1% low FPS", A.low01, B.low01, 0, true)}
        ${card("Stutters", A.stutters, B.stutters, 0, false)}
      </div>
      <figure class="chart-card"><figcaption class="chart-legend"><span><i class="sw s-before"></i>Before · ${fmt(A.secs)} s, ${A.n} frames</span><span><i class="sw s-after"></i>After · ${fmt(B.secs)} s, ${B.n} frames</span><span class="fine">Frame time (ms) across each run</span></figcaption>${chart}</figure>
      <p class="fine">1% and 0.1% lows are the average FPS of the slowest 1% and 0.1% of frames. Stutters are frames that took over 2.5× the median frame time. For a fair comparison, record the same scene with the same settings and length, and run each a couple of times.</p>`;
  }

  function sampleRun(after) {
    let seed = after ? 23 : 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const out = [];
    for (let i = 0, n = after ? 9000 : 6200; i < n; i++) {
      let v;
      if (after) v = 7.1 + (rnd() - 0.5) * 0.7 + (rnd() > 0.997 ? 6 + rnd() * 5 : 0);
      else { v = 10.2 + (rnd() - 0.5) * 3 + Math.sin(i / 90) * 0.8; if (rnd() > 0.992) v += 14 + rnd() * 12; else if (rnd() > 0.95) v += 3 + rnd() * 4; }
      out.push(+v.toFixed(3));
    }
    return out;
  }

  // ==========================================================
  // wiring
  // ==========================================================
  function device() { const r = document.querySelector('input[name="device"]:checked'); return r ? r.value : "laptop"; }

  function dropzone(zone, onFile) {
    const input = zone.querySelector("input[type=file]");
    input.addEventListener("change", () => { if (input.files[0]) onFile(input.files[0]); input.value = ""; });
    ["dragenter", "dragover"].forEach((e) => zone.addEventListener(e, (ev) => { ev.preventDefault(); zone.classList.add("drag"); }));
    ["dragleave", "drop"].forEach((e) => zone.addEventListener(e, (ev) => { ev.preventDefault(); zone.classList.remove("drag"); }));
    zone.addEventListener("drop", (ev) => { const f = ev.dataTransfer.files[0]; if (f) onFile(f); });
  }
  function showError(el, msg) { el.innerHTML = `<div class="verdict-card bad"><span class="label">Couldn't read that file</span><h3>Check the file</h3><p>${esc(msg)}</p></div>`; }

  // throttling
  const thOut = $("#th-result"), thZone = $("#th-drop"), thStatus = $("#th-status");
  let thLast = null;
  function runThrottle(text, label) {
    try { thLast = { text, label }; renderThrottle(analyseHwinfo(text, device()), thOut, label); }
    catch (e) { showError(thOut, e.message); }
  }
  if (thZone) {
    dropzone(thZone, (f) => { thStatus.textContent = "Reading " + f.name + "…"; readFile(f).then((t) => { thStatus.textContent = f.name + " · analysed in your browser"; runThrottle(t, "Your log: " + f.name); }); });
    $("#th-sample").addEventListener("click", () => { thStatus.textContent = "Showing the sample log"; runThrottle(sampleHwinfo(), "Sample log · gaming laptop, 20 minutes"); });
    document.querySelectorAll('input[name="device"]').forEach((r) => r.addEventListener("change", () => { if (thLast) runThrottle(thLast.text, thLast.label); }));
    runThrottle(sampleHwinfo(), "Sample log · gaming laptop, 20 minutes");
  }

  // benchmark compare
  const cmpOut = $("#cmp-result");
  const runs = { before: null, after: null };
  function updateCompare(isSample) {
    try { if (runs.before && runs.after) renderCompare(runs.before, runs.after, cmpOut, isSample); }
    catch (e) { showError(cmpOut, e.message); }
  }
  ["before", "after"].forEach((k) => {
    const zone = $("#cmp-" + k);
    if (!zone) return;
    const st = zone.querySelector(".dz-status");
    dropzone(zone, (f) => {
      st.textContent = "Reading…";
      readFile(f).then((t) => {
        try { const p = parseFrametimes(t); runs[k] = frameStats(p.ft); st.textContent = `${f.name} · ${p.source} · ${runs[k].n} frames`; zone.classList.add("loaded"); updateCompare(false); }
        catch (e) { st.textContent = f.name + " · couldn't read"; showError(cmpOut, e.message); }
      });
    });
  });
  const cmpSample = $("#cmp-sample");
  if (cmpSample) {
    const loadSample = () => {
      runs.before = frameStats(sampleRun(false)); runs.after = frameStats(sampleRun(true));
      $("#cmp-before .dz-status").textContent = "Sample · before tuning"; $("#cmp-after .dz-status").textContent = "Sample · after tuning";
      updateCompare(true);
    };
    cmpSample.addEventListener("click", loadSample);
    loadSample();
  }

  // tabs
  const tabs = document.querySelectorAll("#test-tabs .tab");
  tabs.forEach((b) => b.addEventListener("click", () => {
    tabs.forEach((x) => { const on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
  }));

  // expose parsers for testing
  window.FLTools = { analyseHwinfo, parseFrametimes, frameStats, sampleHwinfo, verdict };
})();
