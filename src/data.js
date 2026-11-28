/* Framerate Lab data: checklist items, hardware database, game guides and the helpers they use.
   Loaded by the page (window.FL) and by scripts/build.mjs to generate the game pages. */
(function (root) {
  // Each item: devices, gpus, goals = where it applies ("*" = all). steps can be an array or an object keyed by gpu.
  const ITEMS = [
    // ---------- Essentials ----------
    { id: "driver", group: "essentials", title: "Update your graphics driver", impact: "high", risk: "safe",
      why: "New drivers often carry game-specific fixes and performance profiles for recent releases.",
      devices: "*", gpus: "*", goals: "*",
      steps: {
        nvidia: ["Open the <b>NVIDIA app</b> (replaced GeForce Experience).", "Go to <b>Drivers</b> and install the latest Game Ready driver.", "Laptop: if the install fails, get the driver from your laptop maker's support page instead."],
        amd: ["Open <b>AMD Software: Adrenalin Edition</b>.", "Check for updates on the Home tab and install the recommended driver.", "Laptop: some AMD laptops need the maker's driver package; check their support page if Adrenalin refuses."],
        intel: ["Open <b>Intel Graphics Software</b> (or Arc Control on older installs).", "Install the latest driver. Arc cards gain a lot from updates, especially in older DirectX 9/11 games."]
      } },
    { id: "refresh", extra: (S) => S.hz > 60 ? "Your screen supports <b>" + S.hz + " Hz</b>. Make sure Windows shows " + S.hz + " Hz, not 60." : "", group: "essentials", title: "Run your display at its full refresh rate", impact: "high", risk: "safe",
      why: "A 144 Hz or 165 Hz screen often ships set to 60 Hz. Fixing it is the single most visible change.",
      devices: "*", gpus: "*", goals: ["fps", "quiet"],
      steps: ["<b>Settings → System → Display → Advanced display</b>.", "Choose the highest value under <b>Choose a refresh rate</b>.", "Desktop: use DisplayPort, or HDMI 2.1 for high-refresh TVs. Old HDMI cables can cap you at 60 Hz."] },
    { id: "monitor-port", group: "essentials", title: "Plug the monitor into the graphics card", impact: "high", risk: "safe",
      why: "Ports on the motherboard use the CPU's integrated graphics, not your GPU.",
      devices: ["desktop"], gpus: "*", goals: "*",
      steps: ["Look at the back of the PC. The display cable should go into the horizontal row of ports lower down (the GPU), not the vertical cluster near USB ports.", "If you moved it, restart and check Task Manager → Performance shows load on the dedicated GPU while gaming."] },
    { id: "power-plug", group: "essentials", title: "Game plugged in", impact: "high", risk: "safe",
      why: "On battery, most gaming laptops cut GPU power by half or more to protect battery and runtime.",
      devices: ["laptop"], gpus: "*", goals: ["fps", "quiet"],
      steps: ["Use the original charger. A USB-C charger with lower wattage can cause the laptop to drain the battery under load.", "Check the charger wattage matches what the laptop shipped with."] },
    { id: "power-mode", group: "essentials", title: "Set the Windows power mode", impact: "med", risk: "safe",
      why: "Power mode tells Windows how hard to push the CPU and how fast to ramp up clocks.",
      devices: "*", gpus: "*", goals: "*",
      steps: ["<b>Settings → System → Power &amp; battery → Power mode</b>.", "Max FPS: <b>Best performance</b> when plugged in.", "Cool &amp; quiet: <b>Balanced</b>.", "Battery: <b>Best power efficiency</b> when on battery."] },
    { id: "game-mode", group: "essentials", title: "Check Game Mode is on", impact: "low", risk: "safe",
      why: "It deprioritises background work and stops Windows Update installing drivers mid-game.",
      devices: "*", gpus: "*", goals: "*",
      steps: ["<b>Settings → Gaming → Game Mode</b> → On (it's on by default, but some tools turn it off)."] },
    { id: "startup", group: "essentials", title: "Trim startup apps", impact: "med", risk: "safe",
      why: "Launchers, RGB suites and chat apps that start with Windows take RAM and CPU time in the background.",
      devices: "*", gpus: "*", goals: "*",
      steps: ["Press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Esc</kbd> → <b>Startup apps</b>.", "Disable anything with High impact you don't need the moment you log in.", "Keep your audio driver, GPU software and antivirus enabled."] },
    { id: "storage", extra: (S) => S.storage === "hdd" ? "Your games are on a hard drive. Moving them to any SSD removes most load-time stutter, and a 1 TB NVMe drive is an inexpensive upgrade." : S.storage === "sata" ? "A SATA SSD is fine for nearly every game today; NVMe mainly shortens load times." : "", group: "essentials", title: "Install games on an SSD and keep it 15% free", impact: (S) => S.storage === "hdd" ? "high" : "med", risk: "safe",
      why: "Modern games stream textures constantly. A full or spinning drive causes stutter and slow loads.",
      devices: "*", gpus: "*", goals: ["fps"],
      steps: ["Move the games you play most to the NVMe SSD (Steam: <b>Settings → Storage → Move</b>).", "Leave around 15% of the drive free so it can maintain its speed."] },

    { id: "ram-upgrade", group: "essentials", title: "Upgrade to 16 GB of RAM or more", impact: "high", risk: "safe",
      why: "8 GB isn't enough for most games released since 2020 alongside Windows, a browser and Discord. You'll see stutter as Windows swaps to disk.",
      devices: "*", gpus: "*", goals: "*", when: (S) => S.ram && S.ram <= 8,
      steps: ["Buy a <b>matched pair</b> of sticks (2×8 GB or 2×16 GB), so memory runs in dual channel.", "Laptop: look up your exact model first. Many thin laptops have RAM soldered to the board and can't be upgraded.", "Match the type (DDR4 or DDR5) and speed your system supports."] },
    { id: "intel-microcode", note: "Exact menu paths for <a href=\"#brands\">ASUS, MSI, Gigabyte and ASRock motherboards</a>.",  group: "essentials", title: "Install the Intel 13th/14th gen stability fix", impact: "high", risk: "moderate",
      why: "Intel found these desktop CPUs can request too much voltage, which causes crashes and can permanently degrade the chip. Intel fixed it in stages; the current fix is microcode 0x12F (May 2025), delivered by a BIOS update. It prevents further damage but can't repair a chip that has already degraded.",
      devices: ["desktop"], gpus: "*", goals: "*", when: (S) => S.cpu && S.cpu.raptor,
      steps: ["Open HWiNFO → your CPU → check <b>Microcode Update Revision</b>. If it's below <code>12F</code>, update.", "Download the latest BIOS for your exact motherboard from the maker's site and flash it with the board's built-in tool.", "After updating, choose the <b>Intel Default Settings</b> power profile in the BIOS if offered.", "Already getting crashes such as \"out of video memory\" during shader compilation? Intel extended the warranty on affected chips: boxed CPUs are claimed through Intel, tray CPUs and prebuilt PCs through the seller."] },
    { id: "x3d-dual", group: "essentials", title: "Keep AMD's chipset driver and Game Bar up to date", impact: "high", risk: "safe",
      why: "Only one of your CPU's two chiplets has the 3D V-Cache. During games Windows parks the other one, which depends on the chipset driver, Game Mode and Xbox Game Bar recognising the game.",
      devices: ["desktop"], gpus: "*", goals: "*", when: (S) => S.cpu && S.cpu.dual,
      steps: ["Install the latest <b>AMD Chipset Driver</b> from AMD's site (not the motherboard's older copy).", "Keep <b>Game Mode</b> on and leave the <b>Xbox Game Bar</b> app installed and updated.", "In the BIOS, leave <b>CPPC Preferred Cores</b> on Auto or Driver.", "If a game runs badly, check Task Manager: half the cores should sit nearly idle while it runs."] },
    { id: "igpu", group: "essentials", title: "Set realistic targets for integrated graphics", impact: "high", risk: "safe",
      why: "Integrated graphics share system RAM, so memory speed and dual channel matter more than any setting.",
      devices: "*", gpus: "*", goals: "*", when: (S) => S.tier === 0,
      steps: ["Make sure RAM runs in dual channel (two sticks, or soldered dual-channel memory). Single channel can halve integrated graphics performance.", "Play at 1080p with FSR or XeSS on Performance, or set the game to 720p–900p.", "Esports titles (CS2, Valorant, Fortnite Performance mode) run well. For heavier games, aim for a steady 30–60 FPS with a cap.", "AMD: some BIOS or vendor apps let you raise <b>UMA Frame Buffer Size</b> to 4 GB, which helps games that check VRAM."] },

    // ---------- Laptop-specific ----------
    { id: "dgpu-app", group: "machine", title: "Make the game use the dedicated GPU", impact: "high", risk: "safe",
      why: "Laptops have two GPUs. Windows sometimes runs a game on the weak integrated one.",
      devices: ["laptop"], gpus: "*", goals: ["fps", "quiet"],
      steps: ["<b>Settings → System → Display → Graphics</b>.", "Find the game (or <b>Add desktop app</b> and pick its .exe), then set <b>GPU preference → High performance</b>.", "Confirm in Task Manager → Performance that GPU 1 (dedicated) is busy while you play."] },
    { id: "mux", extra: (S) => S.brand ? "On your " + S.brand.short + " laptop: <b>" + S.brand.gpu.where + "</b> → <b>" + S.brand.gpu.dgpu + "</b>. " + S.brand.gpu.note : "", group: "machine", title: "Switch to dGPU-only (MUX) mode", impact: "high", risk: "safe",
      why: "Bypassing the integrated GPU removes a copy step and usually adds 5–15% FPS on the built-in screen.",
      devices: ["laptop"], gpus: ["nvidia", "amd"], goals: ["fps"],
      steps: ["Open your laptop's control app: Armoury Crate (ASUS), Legion Space / Vantage (Lenovo), OMEN Gaming Hub (HP), Alienware Command Center (Dell), MSI Center (MSI), Control Center (many others).", "Find <b>GPU mode</b> / <b>Display mode</b> and choose <b>Ultimate</b>, <b>Discrete</b> or <b>dGPU</b>. Restart when asked.", "If you see <b>Advanced Optimus</b> or <b>Auto</b>, that switches for you, which also works."],
      note: "Switch back to Hybrid/Optimus when you're on battery; dGPU-only mode drains the battery much faster." },
    { id: "vendor-mode", extra: (S) => (S.brand ? "On your " + S.brand.short + " laptop, open <b>" + S.brand.perf.where + "</b> and choose <b>" + S.brand.perf[S.goal] + "</b>. " + brandLink(S) + " " : "") + (S.gpu && S.gpu.t > 0 ? "Laptop " + S.gpu.n + " performance depends on its power limit (TGP), which varies a lot between models. In its fastest mode, the GPU Power reading in HWiNFO should come close to the maximum your laptop maker lists." : ""), group: "machine", title: "Choose the right performance profile", impact: "high", risk: "safe",
      why: "The laptop maker's profile sets CPU/GPU power limits and the fan curve, which matters more than any Windows setting.",
      devices: ["laptop"], gpus: "*", goals: "*",
      steps: ["In the same control app, pick a profile:", "Max FPS: <b>Turbo</b> / <b>Performance</b> (plugged in only).", "Cool &amp; quiet: <b>Balanced</b> or <b>Silent</b>, paired with a frame cap.", "Battery: <b>Silent</b> / <b>Eco</b> / <b>Quiet</b>."] },
    { id: "airflow-laptop", group: "machine", title: "Give the intake vents room", impact: "med", risk: "safe",
      why: "Most gaming laptops pull air from underneath. A bed, lap or soft surface blocks it and causes throttling.",
      devices: ["laptop"], gpus: "*", goals: ["fps", "quiet"],
      steps: ["Game on a hard, flat surface. Lifting the back 2–3 cm with a stand lowers temps by several degrees.", "Every few months, blow dust out of the vents with short bursts of compressed air (hold the fans still)."] },
    { id: "battery-cap", group: "machine", title: "Cap FPS and refresh rate on battery", impact: "high", risk: "safe",
      why: "Rendering frames you can't see is the biggest drain. 60 FPS at 60 Hz can double your runtime versus uncapped.",
      devices: ["laptop"], gpus: "*", goals: ["battery"],
      steps: {
        nvidia: ["NVIDIA app → <b>Graphics → Global settings → Max Frame Rate</b>, or use <b>Battery Boost</b> where your driver offers it.", "Drop the display to 60 Hz in <b>Settings → System → Display → Advanced display</b>.", "Use DLSS in Performance mode to cut GPU load further."],
        amd: ["Adrenalin → <b>Gaming → Graphics</b> → set <b>Radeon Chill</b> with a max of 30–60 FPS.", "Drop the display to 60 Hz in <b>Settings → System → Display → Advanced display</b>.", "Use FSR in Performance mode to cut GPU load further."],
        intel: ["Use the game's own frame limiter, or RTSS, at 30–60 FPS.", "Drop the display to 60 Hz in <b>Settings → System → Display → Advanced display</b>.", "Use XeSS in Performance mode to cut GPU load further."]
      } },
    { id: "hybrid-battery", extra: (S) => S.brand ? "On your " + S.brand.short + " laptop: <b>" + S.brand.gpu.where + "</b> → <b>" + (S.brand.gpu.eco || S.brand.gpu.hybrid) + "</b>." : "", group: "machine", title: "Use Hybrid / Eco GPU mode on battery", impact: "high", risk: "safe",
      why: "Lets the dedicated GPU shut off fully when you're not gaming, saving several watts.",
      devices: ["laptop"], gpus: "*", goals: ["battery"],
      steps: ["In your laptop's control app, set GPU mode to <b>Hybrid</b>, <b>Optimus</b>, <b>Standard</b> or <b>Eco</b>.", "Light or older games run fine on the integrated GPU and last far longer."] },
    { id: "charge-limit", extra: (S) => S.brand ? "On your " + S.brand.short + " laptop, look in <b>" + S.brand.battery.where + "</b> for " + S.brand.battery.setting + ". " + brandLink(S) : "", group: "machine", title: "Set a battery charge limit if you're always plugged in", impact: "low", risk: "safe",
      why: "Sitting at 100% while hot wears the battery. Most makers let you cap it at 60–80%.",
      devices: ["laptop"], gpus: "*", goals: "*",
      steps: ["Look for <b>Battery Health Charging</b> / <b>Conservation mode</b> / <b>Battery Care</b> in your control app.", "Turn it off before a trip so you get a full charge."] },

    // ---------- Desktop-specific ----------
    { id: "xmp", note: "Exact menu paths for <a href=\"#brands\">ASUS, MSI, Gigabyte and ASRock motherboards</a>.",  extra: xmpNote, group: "machine", title: "Enable XMP or EXPO for your RAM", impact: "high", risk: "moderate",
      why: "Without it, DDR5 often runs at 4800 MT/s instead of 6000, and DDR4 at 2133 instead of 3200+. CPU-bound games feel this most.",
      devices: ["desktop"], gpus: "*", goals: ["fps"],
      steps: ["Check your current speed: Task Manager → Performance → Memory → <b>Speed</b>.", "Restart and enter the BIOS (usually <kbd>Del</kbd> or <kbd>F2</kbd>).", "Find <b>XMP</b> (Intel boards; ASUS may call it D.O.C.P. on older AMD boards) or <b>EXPO</b> (AMD) and pick Profile 1. Save and exit.", "First boot can take a minute while memory trains. If it won't boot, it'll usually fall back; otherwise clear CMOS."] },
    { id: "rebar", note: "Exact menu paths for <a href=\"#brands\">ASUS, MSI, Gigabyte and ASRock motherboards</a>.",  when: (S) => !(S.gpu && /^(gtx|rtx20|rdna1)$/.test(S.gpu.g)), extra: (S) => S.gpu && /^arc/.test(S.gpu.g) ? "Your <b>" + S.gpu.n + "</b> depends on this. Without Resizable BAR, Arc cards lose a large share of their performance." : "", group: "machine", title: "Turn on Resizable BAR / Smart Access Memory", impact: "med", risk: "moderate",
      why: "Lets the CPU access all of the GPU's VRAM at once. Required for good Intel Arc performance, and helps many games on RTX 30+ and RX 6000+.",
      devices: ["desktop"], gpus: "*", goals: ["fps"],
      steps: {
        nvidia: ["In the BIOS enable <b>Above 4G Decoding</b> and <b>Re-Size BAR Support</b> (CSM must be off).", "Confirm in NVIDIA Control Panel → <b>System Information → Resizable BAR: Yes</b>."],
        amd: ["In the BIOS enable <b>Above 4G Decoding</b> and <b>Re-Size BAR Support</b> (CSM must be off).", "Confirm in Adrenalin → <b>Performance → Tuning</b> or <b>System</b>, where <b>Smart Access Memory</b> should read Enabled."],
        intel: ["<b>Essential for Arc.</b> In the BIOS enable <b>Above 4G Decoding</b> and <b>Re-Size BAR Support</b> (CSM must be off).", "Confirm in Intel Graphics Software that Resizable BAR is enabled. Without it, Arc can lose a large share of its performance."]
      } },
    { id: "case-airflow", group: "machine", title: "Sort out case airflow and fan curves", impact: "med", risk: "safe",
      why: "Front and bottom intake, rear and top exhaust. A smooth fan curve keeps noise down until the heat actually arrives.",
      devices: ["desktop"], gpus: "*", goals: ["fps", "quiet"],
      steps: ["Check fan direction: the side with the frame struts faces where air exits.", "Clean dust filters every month or two.", "In the BIOS fan settings (or Fan Control, a free app), set a gentle curve below ~60 °C and ramp from there."] },
    { id: "gpu-slot", group: "machine", title: "Check the GPU is in the top PCIe x16 slot", impact: "med", risk: "safe",
      why: "Lower full-length slots are often wired as x4, which costs real performance on modern cards.",
      devices: ["desktop"], gpus: "*", goals: ["fps"],
      steps: ["Open GPU-Z and look at <b>Bus Interface</b> while a game is running. You want x16 (or x8 on cards that only have x8)."] },

    // ---------- In-game ----------
    { id: "cap-vrr", extra: (S) => S.hz ? "For your " + S.hz + " Hz screen, cap at <b>" + capFor(S.hz) + " FPS</b>." : "", group: "ingame", title: "Cap your frame rate just below refresh", impact: "high", risk: "safe",
      why: "With G-SYNC/FreeSync this keeps you inside the sync range, cuts input lag and smooths frame pacing. See the frame budget calculator below.",
      devices: "*", gpus: "*", goals: ["fps", "quiet"],
      steps: {
        nvidia: ["NVIDIA Control Panel → <b>Set up G-SYNC</b> → enable it.", "Manage 3D settings → <b>Vertical sync: On</b>, <b>Max Frame Rate</b> a few FPS below refresh (see calculator).", "Turn V-Sync <i>off</i> in-game; the driver handles it."],
        amd: ["Adrenalin → <b>Display</b> → turn on <b>AMD FreeSync</b>.", "<b>Gaming → Graphics</b>: enable <b>Frame Rate Target Control</b> or Radeon Chill a few FPS below refresh.", "Leave in-game V-Sync off."],
        intel: ["Make sure Adaptive Sync is enabled in Intel Graphics Software and on the monitor's own menu.", "Use the game's limiter or RTSS to cap a few FPS below refresh."]
      },
      note: "Cool & quiet: capping lower (e.g. 90 on a 144 Hz screen) can drop GPU power and noise sharply." },
    { id: "latency", group: "ingame", title: "Enable the low-latency mode", impact: "med", risk: "safe",
      why: "Keeps the CPU from running too far ahead of the GPU, so your mouse feels more direct.",
      devices: "*", gpus: "*", goals: ["fps"],
      steps: {
        nvidia: ["In games that support it, set <b>NVIDIA Reflex: On + Boost</b>.", "For other games, NVIDIA Control Panel → <b>Low Latency Mode: On</b>."],
        amd: ["Turn on <b>Radeon Anti-Lag</b> in Adrenalin → Gaming → Graphics.", "Use <b>Anti-Lag 2</b> in-game where it's offered."],
        intel: ["Enable <b>XeLL</b> (Xe Low Latency) in games that support it, usually alongside XeSS."]
      } },
    { id: "upscale", extra: upscaleNote, group: "ingame", title: "Use upscaling before lowering resolution", impact: "high", risk: "safe",
      why: "Modern upscalers render at a lower resolution and reconstruct the image, giving 30–60% more FPS for a small quality cost.",
      devices: "*", gpus: "*", goals: "*",
      steps: {
        nvidia: ["Turn on <b>DLSS Super Resolution</b> at <b>Quality</b> (1440p/4K) or <b>Balanced</b>.", "Frame Generation adds smoothness but also latency; use it when your base FPS is already 50–60+.", "Always run at your screen's native resolution and let DLSS scale."],
        amd: ["Turn on <b>FSR</b> at <b>Quality</b>. On RX 9000 cards, FSR 4 looks noticeably better than FSR 3.", "Frame Generation helps when base FPS is 50–60+.", "Avoid lowering the game resolution itself; it looks much softer than FSR."],
        intel: ["Turn on <b>XeSS</b> at <b>Quality</b>; it runs best on Arc hardware.", "Avoid lowering the game resolution itself; it looks much softer than XeSS."]
      } },
    { id: "settings-heavy", extra: targetNote, group: "ingame", title: "Drop the settings that cost the most", impact: "high", risk: "safe",
      why: "A few options eat most of the frame time. Dropping them from Ultra to High is often hard to see.",
      devices: "*", gpus: "*", goals: "*",
      steps: ["Lower first: <b>volumetric fog/clouds</b>, <b>shadows</b>, <b>screen-space reflections</b>, <b>ray-traced GI/reflections</b>.", "Keep: <b>textures</b> (if you have the VRAM), <b>anisotropic filtering 16x</b>.", "If VRAM use is over your card's limit (watch in the overlay), drop textures one step to fix stutter."] },
    { id: "vram", group: "ingame", title: "Keep textures within your VRAM", impact: "high", risk: "safe",
      why: "When a game needs more video memory than the card has, it borrows system RAM and you get sudden stutter, even at high average FPS.",
      devices: "*", gpus: "*", goals: "*", when: (S) => S.vram && S.vram <= 8 && S.tier > 0,
      steps: ["Show <b>GPU memory usage</b> in the Afterburner/RTSS overlay or the game's own performance overlay.", "If it sits within ~0.5 GB of your card's limit, drop <b>Texture Quality</b> one step. That usually fixes the stutter with little visible change.", "Ray tracing and frame generation both use extra VRAM; turn them off first on cards with 8 GB or less."] },
    { id: "overlays", group: "ingame", title: "Turn off overlays and background capture you don't use", impact: "low", risk: "safe",
      why: "Each overlay hooks into the game. Instant replay recording costs a few percent continuously.",
      devices: "*", gpus: "*", goals: "*",
      steps: ["Windows: <b>Settings → Gaming → Captures → Record what happened</b> off.", "Disable unused overlays in Discord, Steam and your GPU software.", "Keep one overlay for FPS monitoring, not three."] },

    // ---------- Advanced ----------
    { id: "gpu-undervolt", extra: (S) => S.tier >= 4 ? "High-end cards like yours often drop 20% or more in power for a 0–3% performance change." : "", group: "advanced", title: "Undervolt the graphics card", impact: "high", risk: "advanced",
      why: "Most GPUs run more voltage than they need. An undervolt keeps the same clocks with 10–25% less power, heat and noise.",
      devices: "*", gpus: "*", goals: ["fps", "quiet"],
      steps: {
        nvidia: ["MSI Afterburner → press <kbd>Ctrl</kbd>+<kbd>F</kbd> to open the curve editor.", "Pick a point (e.g. 900 mV) and raise it to the clock you normally boost to; flatten everything to the right.", "Apply and test in a demanding game for 30 minutes. Crashes mean raise the voltage a step."],
        amd: ["Adrenalin → <b>Performance → Tuning → Custom</b> → GPU Tuning → <b>Voltage offset</b> (or max voltage).", "Lower in small steps (e.g. −25 mV), testing between each.", "Crashes or driver timeouts mean you went too far; go back a step."],
        intel: ["Intel Graphics Software → Performance → <b>Voltage offset</b> / tuning sliders.", "Lower in small steps and test between each. Revert if games crash."]
      },
      note: "Laptops: some models lock the GPU curve. Afterburner still works on many, but watch for the laptop's own control app overriding it." },
    { id: "pbo", extra: (S) => S.cpu && S.cpu.x3d ? "Your X3D CPU: a negative Curve Optimizer helps, but raising PBO power limits gains little. Keeping it cool matters more, as it boosts higher at lower temperatures." : "", group: "advanced", title: "Tune CPU boost (Ryzen Curve Optimizer / Intel limits)", impact: "med", risk: "advanced",
      why: "A negative Curve Optimizer offset lets Ryzen CPUs boost higher at lower temps. On recent Intel CPUs, making sure the board uses Intel's default power profile improves stability.",
      devices: ["desktop"], gpus: "*", goals: ["fps", "quiet"],
      steps: ["Update the BIOS first (see next item).", "Ryzen: BIOS → <b>Precision Boost Overdrive → Curve Optimizer → All cores, Negative, 10–20</b>. Stress-test with OCCT.", "Intel 13th/14th gen: choose the <b>Intel Default Settings</b> profile in BIOS for stability. Leave it there unless you know why you'd change it."] },
    { id: "bios", note: "Exact menu paths for <a href=\"#brands\">ASUS, MSI, Gigabyte and ASRock motherboards</a>.",  group: "advanced", title: "Update the BIOS", impact: "med", risk: "advanced",
      why: "Updates fix memory compatibility, boost behaviour and CPU microcode issues. A failed flash can brick the board, so do it carefully.",
      devices: ["desktop", "laptop"], gpus: "*", goals: ["fps"],
      steps: ["Download only from your motherboard or laptop maker's support page for your exact model.", "Laptop: plug in and keep it plugged in. Desktop: don't flash during a storm or with an unstable power supply.", "Use the board's built-in flash tool (EZ Flash, Q-Flash, M-Flash) from a USB stick.", "Your BIOS settings (XMP, fan curves) reset afterwards; re-enable them."] }
  ];

  const GROUPS = {
    essentials: { name: "Essentials", note: "Do these first" },
    machine: { name: "For your machine", note: "" },
    ingame: { name: "In-game & driver", note: "Per game" },
    advanced: { name: "Advanced", note: "Back up settings first" }
  };
  const IMPACT = { high: 0, med: 1, low: 2 };
  const NAMES = { laptop: "Laptop", desktop: "Desktop", nvidia: "NVIDIA", amd: "AMD", intel: "Intel Arc", fps: "Max FPS", quiet: "Cool & quiet", battery: "Battery" };

  // t: performance tier (0 integrated … 5 enthusiast), v: desktop VRAM, lv: typical laptop VRAM
  const GPUS = [
    ["NVIDIA GeForce", [
      ["gtx1650","GTX 1650","gtx",1,4],["gtx1660","GTX 1660 / 1660 Super / 1660 Ti","gtx",1,6],
      ["rtx2060","RTX 2060","rtx20",2,6],["rtx2070","RTX 2070 / 2070 Super","rtx20",2,8],["rtx2080","RTX 2080 / 2080 Super / 2080 Ti","rtx20",3,8],
      ["rtx3050","RTX 3050","rtx30",1,8,4],["rtx3060","RTX 3060","rtx30",2,12,6],["rtx3060ti","RTX 3060 Ti","rtx30",3,8],["rtx3070","RTX 3070 / 3070 Ti","rtx30",3,8],["rtx3080","RTX 3080 / 3080 Ti","rtx30",4,10,8],["rtx3090","RTX 3090 / 3090 Ti","rtx30",4,24],
      ["rtx4050","RTX 4050 (laptop)","rtx40",2,6,6],["rtx4060","RTX 4060","rtx40",2,8],["rtx4060ti","RTX 4060 Ti","rtx40",3,8],["rtx4070","RTX 4070","rtx40",3,12,8],["rtx4070s","RTX 4070 Super / 4070 Ti","rtx40",4,12],["rtx4070tis","RTX 4070 Ti Super","rtx40",4,16],["rtx4080","RTX 4080 / 4080 Super","rtx40",5,16,12],["rtx4090","RTX 4090","rtx40",5,24,16],
      ["rtx5050","RTX 5050","rtx50",2,8],["rtx5060","RTX 5060","rtx50",2,8],["rtx5060ti","RTX 5060 Ti","rtx50",3,16,8],["rtx5070","RTX 5070","rtx50",4,12,8],["rtx5070ti","RTX 5070 Ti","rtx50",4,16,12],["rtx5080","RTX 5080","rtx50",5,16,16],["rtx5090","RTX 5090","rtx50",5,32,24]
    ]],
    ["AMD Radeon", [
      ["rx5700","RX 5600 XT / 5700 / 5700 XT","rdna1",2,8],
      ["rx6600","RX 6600 / 6600 XT / 6650 XT","rdna2",2,8],["rx6700","RX 6700 XT / 6750 XT","rdna2",3,12],["rx6800","RX 6800 / 6800 XT","rdna2",4,16],["rx6900","RX 6900 XT / 6950 XT","rdna2",4,16],
      ["rx7600m","RX 7600M / 7600S (laptop)","rdna3",2,8,8],["rx7600","RX 7600 / 7600 XT","rdna3",2,8],["rx7700","RX 7700 XT","rdna3",3,12],["rx7800","RX 7800 XT / 7900 GRE","rdna3",4,16],["rx7900xt","RX 7900 XT","rdna3",4,20],["rx7900xtx","RX 7900 XTX","rdna3",5,24],
      ["rx9060","RX 9060 XT","rdna4",3,16],["rx9070","RX 9070 / 9070 XT","rdna4",4,16]
    ]],
    ["Intel Arc", [
      ["arca380","Arc A380","arcA",1,6],["arca750","Arc A750 / A770","arcA",2,8],["arcb580","Arc B570 / B580","arcB",2,12]
    ]],
    ["Integrated graphics", [
      ["igpu-amd","AMD Radeon 680M / 780M / 880M / 890M","igpu-amd",0,0],["igpu-intel","Intel Iris Xe / Arc integrated","igpu-intel",0,0]
    ]]
  ];
  const GPU_BY_ID = {};
  GPUS.forEach(([grp, list]) => list.forEach(([id, n, g, t, v, lv]) => {
    GPU_BY_ID[id] = { id, n, g, t, v, lv: lv || v, brand: /^(rtx|gtx)/.test(g) ? "nvidia" : /^(rdna|igpu-amd)/.test(g) ? "amd" : "intel" };
  }));
  const CPUS = [
    ["Desktop", [
      ["i-old","Intel Core 10th / 11th gen",{v:"intel",p:"desktop",t:1}],["i-12","Intel Core 12th gen",{v:"intel",p:"desktop",t:2}],
      ["i-rpl","Intel Core 13th / 14th gen",{v:"intel",p:"desktop",t:3,raptor:true}],["i-arl","Intel Core Ultra 200S",{v:"intel",p:"desktop",t:3}],
      ["a-old","AMD Ryzen 1000–3000",{v:"amd",p:"desktop",t:1}],["a-5000","AMD Ryzen 5000",{v:"amd",p:"desktop",t:2}],
      ["a-5x3d","AMD Ryzen 7 5800X3D / 5700X3D",{v:"amd",p:"desktop",t:3,x3d:true}],["a-7000","AMD Ryzen 7000 / 9000 (non-X3D)",{v:"amd",p:"desktop",t:3,am5:true}],
      ["a-x3d","AMD Ryzen 7 7800X3D / 9800X3D",{v:"amd",p:"desktop",t:3,x3d:true,am5:true}],["a-x3d2","AMD Ryzen 9 7900X3D / 7950X3D / 9900X3D / 9950X3D",{v:"amd",p:"desktop",t:3,x3d:true,dual:true,am5:true}]
    ]],
    ["Laptop", [
      ["il-old","Intel Core 10th–12th gen (laptop)",{v:"intel",p:"laptop",t:2}],["il-new","Intel Core 13th / 14th gen H / HX (laptop)",{v:"intel",p:"laptop",t:3}],
      ["il-ultra","Intel Core Ultra (laptop)",{v:"intel",p:"laptop",t:3}],["al-mid","AMD Ryzen 5000–8000 H / HS (laptop)",{v:"amd",p:"laptop",t:2}],
      ["al-hx","AMD Ryzen HX / AI 300 (laptop)",{v:"amd",p:"laptop",t:3}]
    ]]
  ];
  const CPU_BY_ID = {};
  CPUS.forEach(([grp, list]) => list.forEach(([id, n, f]) => { CPU_BY_ID[id] = Object.assign({ id, n }, f); }));
  const HZ = [60, 75, 100, 120, 144, 165, 170, 180, 240, 300, 360, 480];
  const TIERS = [
    ["Integrated", "720p–1080p low settings; esports titles run well"],
    ["Entry level", "1080p medium–low, 60 FPS in new games"],
    ["Mainstream", "1080p high, 60–100+ FPS"],
    ["Upper mid-range", "1440p high, or 1080p at high refresh"],
    ["High end", "1440p at high refresh, or 4K with upscaling"],
    ["Enthusiast", "4K high refresh, ray tracing on"]
  ];


  const mine = (t) => ({ t });
  const brandLink = (S) => '<a href="laptops/' + S.brand.slug + '/">Full ' + S.brand.short + ' guide</a>.';
  const capFor = (hz) => Math.floor(hz - (hz * hz) / 3600);
  const isDlss = (g) => /^rtx/.test(g.g);
  const upName = (g) => isDlss(g) ? "DLSS" : /^arc|igpu-intel/.test(g.g) ? "XeSS" : "FSR";
  function upMode(S) {
    if (S.tier === 0) return "Performance";
    if (S.res === "4k") return S.tier >= 5 ? "Quality" : "Performance";
    if (S.res === "1440" || S.res === "uw") return S.tier >= 4 ? "Quality" : "Balanced";
    return S.tier != null && S.tier <= 1 ? "Balanced" : "Quality";
  }
  function rtAdvice(S) {
    if (!S.gpu) return "Only on RTX 4070-class and up";
    const g = S.gpu.g;
    if (/^rtx(40|50)$/.test(g) && S.tier >= 4) return mine("Path tracing (RT Overdrive) + DLSS + Frame Gen");
    if ((isDlss(S.gpu) && S.tier >= 3) || (g === "rdna4" && S.tier >= 4)) return mine("Ray tracing: Medium preset");
    return mine("Off");
  }
  function xmpNote(S) {
    if (!S.ramSpeed || !S.ramType) return S.cpu && S.cpu.am5 ? "On Ryzen 7000/9000, 6000 MT/s is the usual sweet spot for DDR5." : "";
    const base = S.ramType === "ddr5" ? 4800 : 2666;
    if (S.ramSpeed <= base) return "Your RAM runs at <b>" + S.ramSpeed + " MT/s</b>, the default fallback speed. Most " + (S.ramType === "ddr5" ? "DDR5 kits are rated 5600–6400" : "DDR4 kits are rated 3200–3600") + ", so XMP/EXPO is probably off. This is likely your biggest free gain.";
    return "Your RAM already runs at <b>" + S.ramSpeed + " MT/s</b>, so XMP/EXPO looks like it's on. You can tick this off.";
  }
  function upscaleNote(S) {
    if (!S.gpu) return "";
    const g = S.gpu.g, mode = upMode(S), res = { "1080": "1080p", "1440": "1440p", uw: "ultrawide 1440p", "4k": "4K" }[S.res];
    const head = "Start with <b>" + upName(S.gpu) + " " + mode + "</b>" + (res ? " at " + res : "") + ". ";
    const feat = {
      gtx: "GTX cards don't support DLSS. Use FSR or XeSS, which run on any GPU.",
      rtx20: "You have DLSS Super Resolution but not DLSS Frame Generation (RTX 40 and newer). The NVIDIA app can upgrade supported games to the newest DLSS Super Resolution model, and some games let you pair DLSS with FSR Frame Generation.",
      rtx30: "You have DLSS Super Resolution but not DLSS Frame Generation (RTX 40 and newer). The NVIDIA app can upgrade supported games to the newest DLSS Super Resolution model, and some games let you pair DLSS with FSR Frame Generation.",
      rtx40: "Your card also supports DLSS Frame Generation (2x). The NVIDIA app can upgrade supported games to the newest DLSS Super Resolution model.",
      rtx50: "Your card also supports DLSS Multi Frame Generation: up to 4x, and up to 6x or Dynamic Multi Frame Generation in games with DLSS 4.5. Higher multipliers make sense only on 165 Hz+ screens with a base of 60+ FPS.",
      rdna1: "Use FSR in games. Your card doesn't support AMD Fluid Motion Frames.",
      rdna2: "Use FSR in games, and turn on AMD Fluid Motion Frames 2 in Adrenalin for games without built-in frame generation.",
      rdna3: S.laptop ? "Use FSR in games, and turn on AMD Fluid Motion Frames 2 in Adrenalin for games without built-in frame generation." : "Use FSR in games. With Adrenalin 26.6.2 or later, RX 7000 desktop cards also get FSR 4.1, AMD's machine-learning upscaler, in supported games. AMD Fluid Motion Frames 2 in Adrenalin adds frame generation to games without it.",
      rdna4: "Your card supports FSR 4, the machine-learning upscaler, which looks clearly better than FSR 3. Adrenalin can upgrade FSR 3.1 games to FSR 4.",
      arcA: "XeSS runs its best path on Arc's XMX units, and looks better than FSR on your card.",
      arcB: "XeSS runs its best path on Arc's XMX units. XeSS Frame Generation is available in supported games.",
      "igpu-amd": "Integrated graphics: use Performance mode, or lower the game resolution to 720p–900p.",
      "igpu-intel": "Integrated graphics: use Performance mode, or lower the game resolution to 720p–900p."
    }[g] || "";
    return head + feat;
  }
  function targetNote(S) {
    if (S.tier == null) return "";
    let t = "Your " + S.gpu.n + (S.laptop && S.tier > 0 ? " (laptop)" : "") + " is <b>" + TIERS[S.tier][0].toLowerCase() + "</b>: aim for " + TIERS[S.tier][1] + ".";
    if (S.res === "4k" && S.tier <= 3) t += " On a 4K screen, rely on upscaling in Performance mode rather than lowering the resolution.";
    if ((S.res === "1440" || S.res === "uw") && S.tier <= 1) t += " At 1440p, expect to use upscaling in every new game.";
    return t;
  }


  function matchGpu(raw) {
    const s = raw.toUpperCase();
    let m;
    if ((m = s.match(/RTX\s*(\d{4})\s*(TI\s*SUPER|TI|SUPER)?/))) {
      const n = m[1], suf = (m[2] || "").replace(/\s+/g, "");
      const map = { "2060":"rtx2060","2070":"rtx2070","2080":"rtx2080","3050":"rtx3050","3070":"rtx3070","3080":"rtx3080","3090":"rtx3090","4050":"rtx4050","4080":"rtx4080","4090":"rtx4090","5050":"rtx5050","5080":"rtx5080","5090":"rtx5090" };
      if (n === "3060") return suf === "TI" ? "rtx3060ti" : "rtx3060";
      if (n === "4060") return suf === "TI" ? "rtx4060ti" : "rtx4060";
      if (n === "4070") return suf === "TISUPER" ? "rtx4070tis" : suf ? "rtx4070s" : "rtx4070";
      if (n === "5060") return suf === "TI" ? "rtx5060ti" : "rtx5060";
      if (n === "5070") return suf === "TI" ? "rtx5070ti" : "rtx5070";
      return map[n] || null;
    }
    if ((m = s.match(/GTX\s*(16\d\d)/))) return m[1] === "1650" ? "gtx1650" : "gtx1660";
    if ((m = s.match(/RX\s*(\d{4})\s*(XTX|XT|GRE|M|S)?/))) {
      const n = m[1], suf = m[2] || "";
      if (/^5[67]/.test(n)) return "rx5700";
      if (/^66/.test(n)) return "rx6600";
      if (/^67/.test(n)) return "rx6700";
      if (n === "6800") return "rx6800";
      if (/^69/.test(n)) return "rx6900";
      if (n === "7600") return suf === "M" || suf === "S" ? "rx7600m" : "rx7600";
      if (n === "7700") return "rx7700";
      if (n === "7800" || (n === "7900" && suf === "GRE")) return "rx7800";
      if (n === "7900") return suf === "XTX" ? "rx7900xtx" : "rx7900xt";
      if (n === "9060") return "rx9060";
      if (n === "9070") return "rx9070";
      return null;
    }
    if ((m = s.match(/ARC.*?\b([AB])(\d{3})\b/))) return m[1] === "B" ? "arcb580" : m[2] === "380" ? "arca380" : "arca750";
    if (/RADEON.*(GRAPHICS|\d{3}M)|VEGA/.test(s)) return "igpu-amd";
    if (/IRIS|UHD|INTEL.*ARC.*GRAPHICS|INTEL.*GRAPHICS/.test(s)) return "igpu-intel";
    return null;
  }

  // ---------- game guides ----------
  const GAMES = [
    { id: "cs2", slug: "cs2-best-settings", short: "CS2", genre: "Competitive shooter",
      where: "Settings → Video → Advanced Video",
      intro: "Counter-Strike 2 runs on Source 2 and leans hard on the CPU. Most systems hit a CPU limit long before the graphics card is busy, so the settings that matter are the ones that keep frame times steady and players easy to see.",
      faq: [
        ["Does lowering resolution increase FPS in CS2?", "Only if your graphics card is the limit. Most systems are CPU-limited in CS2, so a lower resolution or stretched 4:3 changes FPS very little. Check GPU usage in an overlay first: below about 90% means the CPU is the limit."],
        ["Why does CS2 feel stuttery when my FPS is high?", "Average FPS hides spikes. Look at 1% lows and the frame-time graph instead. A frame cap just below your refresh rate, closing extra overlays and making sure RAM runs at its rated speed (XMP/EXPO) usually smooth it out."],
        ["Should I use FSR in CS2?", "Only on very weak graphics cards. Upscaling softens distant detail, which matters when you're looking for a few pixels of a head at long range."]
      ],
      name: "Counter-Strike 2", bound: "CPU",
      summary: "Competitive shooter where high, stable FPS and visibility matter more than looks. Most players run low detail with a few exceptions that help spotting.",
      rows: [
        ["Display Mode", "Fullscreen", "Lowest latency, especially if you play below native resolution."],
        ["Boost Player Contrast", "Enabled", "Makes player models stand out from the background."],
        ["Wait for Vertical Sync", "Disabled", "Use a driver-level cap with VRR instead (see Frame budget)."],
        ["Anti-Aliasing Mode", (S) => S.tier != null && S.tier <= 1 ? mine("CMAA2") : "CMAA2 or 4x MSAA", "CMAA2 is the cheapest; MSAA is sharper on distant edges if you have FPS to spare."],
        ["Shader / Particle Detail", "Low", "Smoke and effects are clearer and cheaper on Low."],
        ["Texture Filtering", "Anisotropic 16x", "Almost free on any modern GPU."],
        ["Ambient Occlusion", "Disabled or Medium", "Small FPS cost; many players keep Medium for depth around corners and objects."],
        ["FidelityFX Super Resolution", (S) => S.tier != null && S.tier <= 1 ? mine("Balanced") : "Disabled (Highest Quality)", (S) => S.tier != null && S.tier <= 1 ? "Your GPU benefits from upscaling here. Balanced is a fair trade for steadier FPS." : "Upscaling blurs distant heads; only use it on very weak GPUs."],
        ["NVIDIA Reflex Low Latency", "Enabled + Boost", "Lowers input lag.", "nvidia"],
        ["Max Frames Per Second", (S) => S.hz ? mine(capFor(S.hz) + " (with G-SYNC/FreeSync) or 0") : "Just below refresh, or 0 (uncapped)", "Capped with VRR feels smoother; uncapped gives the lowest latency on a fast CPU."]
      ] },
    { id: "valorant", slug: "valorant-best-settings", short: "Valorant", genre: "Competitive shooter",
      where: "Settings → Video → Graphics Quality",
      intro: "Valorant runs on almost anything, but its frame rate depends on CPU speed and memory far more than on the graphics card. Use low detail for clarity, then spend your effort on latency and frame pacing.",
      faq: [
        ["Why doesn't lowering settings raise my FPS in Valorant?", "Because the CPU and RAM are the limit, not the graphics card. Turning on Multithreaded Rendering (on CPUs with 8+ threads), enabling XMP/EXPO for your RAM and closing background apps help more than any graphics setting."],
        ["Should I cap FPS in Valorant?", "With a G-SYNC or FreeSync monitor, capping a few FPS below refresh gives the smoothest result. Without adaptive sync, many competitive players leave it uncapped for the lowest latency."],
        ["Is NVIDIA Reflex worth turning on?", "Yes, set it to On + Boost. It reduces system latency without lowering FPS in any meaningful way."]
      ],
      name: "Valorant", bound: "CPU",
      summary: "Light on the GPU, heavy on CPU and RAM speed. Even modest laptops can hold 200+ FPS, so focus on low latency and stable frame times.",
      rows: [
        ["Multithreaded Rendering", "On (CPUs with 8+ threads)", "Riot recommends it for CPUs with 8 or more threads. It usually raises FPS; if your 1% lows get worse, try it off."],
        ["Material / Texture / Detail Quality", "Low", "Little visual loss and the clearest image for spotting."],
        ["Anti-Aliasing", (S) => S.tier === 0 ? mine("None or MSAA 2x") : "MSAA 2x or 4x", "Low cost and keeps edges clean."],
        ["Improve Clarity", "Off", "Can cost up to a third of your FPS. Turn it on only with plenty of headroom."],
        ["Experimental Sharpening", "Off", "Large performance cost for a small visual change."],
        ["Bloom / Distortion / Cast Shadows", "Off", "Removes visual noise around abilities."],
        ["NVIDIA Reflex Low Latency", "On + Boost", "Lowers input lag.", "nvidia"],
        ["Limit FPS Always", (S) => S.hz ? mine("On, " + capFor(S.hz) + " FPS, or off") : "Cap slightly below refresh, or off", "Cap with VRR for smoothness; uncapped if you want the lowest possible latency."]
      ] },
    { id: "fortnite", slug: "fortnite-best-settings", short: "Fortnite", genre: "Battle royale",
      where: "Settings → Video and Graphics",
      intro: "Fortnite's Unreal Engine 5 features can make it one of the most demanding games on PC, or one of the lightest. The rendering mode and a handful of Lumen and Nanite options decide which.",
      faq: [
        ["DirectX 12 or Performance mode?", "For competitive play, Performance mode. Epic's own competitive guide uses it: it runs on DirectX 12 but turns off most rendering features to lighten the load on CPU and GPU. For the best visuals on a strong card, use DirectX 12 with Nanite and Lumen instead."],
        ["Why does Fortnite stutter after an update?", "The game recompiles shaders after updates and driver changes. Stutter usually fades after a few matches. Avoid judging a settings change until it does."],
        ["Do Lumen and Nanite matter for competitive play?", "No. They improve lighting and geometry detail but cost a lot of FPS. Competitive players turn off Global Illumination, Reflections and Nanite."]
      ],
      name: "Fortnite", bound: "Both",
      summary: "Can be very light or very heavy depending on rendering mode. Competitive players use Performance mode; the DirectX 12 options below apply if you choose DirectX 12 for better visuals.",
      rows: [
        ["Rendering Mode", (S) => S.tier == null ? "Performance (competitive) or DirectX 12 (visuals)" : S.tier <= 1 ? mine("Performance") : mine("Performance for competitive, DirectX 12 for visuals"), "Epic's competitive guide uses Performance mode. The settings below apply in DirectX 12 mode."],
        ["Nanite Virtualized Geometry", "Off (competitive)", "High GPU cost; detail mostly not needed for play."],
        ["Global Illumination / Reflections", "Off", "These enable Lumen, the most expensive settings in the game."],
        ["Shadows", "Off", "Large FPS gain and fewer dark areas."],
        ["View Distance", "Epic or Far", "Helps you see players and builds at range; modest cost."],
        ["Textures", (S) => !S.vram ? "Medium–High" : mine(S.vram <= 4 ? "Low" : S.vram <= 6 ? "Medium" : S.vram <= 8 ? "High (Medium if you see stutter)" : "Epic"), "Set to what your VRAM allows; drop if you see stutter."],
        ["Temporal Super Resolution / DLSS", (S) => S.gpu ? mine((isDlss(S.gpu) ? "DLSS " : "TSR ") + upMode(S)) : "Quality", "Better image than lowering 3D resolution."],
        ["Low Latency Mode", "On + Boost", "NVIDIA Reflex; lowers input lag.", "nvidia"]
      ] },
    { id: "cyberpunk", slug: "cyberpunk-2077-best-settings", short: "Cyberpunk 2077", genre: "Open-world RPG",
      where: "Settings → Graphics",
      intro: "Cyberpunk 2077 is a showcase for upscaling, frame generation and ray tracing, which also makes it one of the heaviest games to run well. A few settings cost far more than they show.",
      faq: [
        ["Is frame generation worth using in Cyberpunk 2077?", "Yes, if your base frame rate is already about 50 or higher. It makes motion smoother, but it can't fix low base FPS and adds some input lag."],
        ["Which upscaler should I use?", "DLSS on NVIDIA RTX cards, FSR on AMD cards and XeSS on Intel Arc. Use Quality at 1080p, Quality or Balanced at 1440p and Performance at 4K."],
        ["Can I use path tracing?", "Path tracing (RT Overdrive) is realistic on an RTX 4080-class card or better with DLSS and frame generation. On most other cards, the Ray Tracing Medium preset, or ray tracing off, is the better trade."]
      ],
      name: "Cyberpunk 2077", bound: "GPU",
      summary: "A heavy single-player game where upscaling and a few expensive options decide your frame rate. Aim for a stable 60+ rather than maximum FPS.",
      rows: [
        ["Resolution Scaling", (S) => S.gpu ? mine(upName(S.gpu) + " " + upMode(S)) : "DLSS / FSR / XeSS Quality", "The biggest single FPS gain with little visible loss."],
        ["Frame Generation", (S) => !S.gpu ? "On if base FPS is 50+" : S.tier === 0 ? mine("Off") : mine(S.gpu.g === "rtx50" ? "DLSS Multi Frame Generation" : S.gpu.g === "rtx40" ? "DLSS Frame Generation" : "FSR Frame Generation"), (S) => S.gpu && S.gpu.g === "rtx50" ? "Pick the lowest multiplier that reaches your refresh rate. Higher ones only make sense on 165 Hz+ screens with a base of 60+ FPS." : "Adds smoothness; adds latency if your base FPS is under about 50."],
        ["Texture Quality", (S) => !S.vram ? "High on 10 GB+, Medium on 8 GB" : mine(S.vram >= 10 ? "High" : S.vram >= 8 ? "Medium (High at 1080p)" : "Low or Medium"), "Exceeding VRAM causes stutter rather than lower average FPS."],
        ["Screen Space Reflections", "Low or Medium", "One of the most expensive settings; dropping it gains roughly 10–15%."],
        ["Volumetric Fog Resolution", "Low or Medium", "The next most expensive setting; Low gains roughly 10–15% with little visible change."],
        ["Volumetric Cloud Quality", "Medium", "Hard to tell apart from High in play."],
        ["Cascaded Shadows Range", "Medium", "Distant shadow detail is rarely noticeable."],
        ["Crowd Density", (S) => S.cpu ? mine(S.cpu.t <= 1 ? "Low" : "Medium") : "Medium", "Reduces CPU load in busy city areas."],
        ["Ray Tracing / Path Tracing", rtAdvice, "Use with upscaling and frame generation; otherwise leave off."]
      ] },
    { id: "apex", slug: "apex-legends-best-settings", short: "Apex Legends", genre: "Battle royale",
      where: "Settings → Video",
      intro: "Apex Legends rewards a high, steady frame rate. Its big options are texture streaming, which depends on your video memory, and a set of shadow and lighting effects that cost a lot for little gameplay value.",
      faq: [
        ["How do I uncap FPS in Apex Legends?", "Add the launch option +fps_max followed by a number (for example +fps_max 157) in Steam or the EA app. Use a value just below your refresh rate with G-SYNC or FreeSync, or 0 for uncapped."],
        ["What Texture Streaming Budget should I use?", "Match it to your graphics card's video memory and leave some headroom. Each option shows the VRAM it expects. Too high a setting causes stutter, not lower average FPS."],
        ["Should I turn off Adaptive Resolution?", "Yes, set its FPS target to 0. Otherwise the game lowers the resolution in fights, which makes enemies blurrier exactly when it matters."]
      ],
      name: "Apex Legends", bound: "Both",
      summary: "Fast battle royale where a high, stable frame rate and clear visibility matter most. Shadows and volumetric lighting are the main costs.",
      rows: [
        ["V-Sync", "Disabled", "Use a driver-level cap with VRR instead (see Frame budget)."],
        ["Adaptive Resolution FPS Target", "0 (off)", "Stops the game blurring the image in busy fights."],
        ["Anti-Aliasing", (S) => S.tier === 0 ? mine("None") : "TSAA", "Removes shimmer; None gives a few more FPS on weak GPUs."],
        ["Texture Streaming Budget", (S) => !S.vram ? "An option at least 2 GB below your VRAM" : mine(S.vram >= 10 ? "The option labelled 8 GB" : "The option labelled about " + Math.max(2, S.vram - 2) + " GB"), "Option names differ between builds, but each shows the VRAM it expects. Too high a budget causes stutter."],
        ["Texture Filtering", "Anisotropic 16x", "Almost free on any modern GPU."],
        ["Ambient Occlusion Quality", "Disabled", "Costs FPS and darkens areas where players hide."],
        ["Sun Shadow Coverage / Detail", "Low", "Large FPS gain in open areas."],
        ["Spot Shadow Detail / Dynamic Spot Shadows", "Disabled", "Expensive and mostly cosmetic."],
        ["Volumetric Lighting", "Disabled", "Removes haze that can hide enemies."],
        ["Model / Effects Detail", "Medium / Low", "Effects on Low keeps abilities and smoke cheaper."],
        ["NVIDIA Reflex", "Enabled + Boost", "Lowers input lag.", "nvidia"],
        ["Frame cap (launch option)", (S) => S.hz ? mine("+fps_max " + capFor(S.hz)) : "+fps_max just below refresh", "Set it in Steam or EA app launch options."]
      ] },
    { id: "rivals", slug: "marvel-rivals-best-settings", short: "Marvel Rivals", genre: "Hero shooter",
      where: "Settings → Display and Graphics",
      intro: "Marvel Rivals is built on Unreal Engine 5, so its lighting and reflection options can cost more FPS than the game's visuals suggest. In busy team fights, steady frame times matter more than detail.",
      faq: [
        ["Why does my FPS drop so much in team fights?", "Ability effects, destruction and many players on screen load both the CPU and GPU at once. Lowering Effects Quality and Shadow Quality helps most, and a frame cap keeps the drops from feeling as sharp."],
        ["Should I use frame generation in Marvel Rivals?", "Not for competitive play. It adds input latency, which matters more in a fast shooter than extra smoothness. Use upscaling instead."],
        ["Which upscaler should I pick?", "DLSS on NVIDIA RTX cards, XeSS on Intel Arc and FSR on AMD or older cards, at Quality or Balanced. All beat lowering the resolution directly."]
      ],
      name: "Marvel Rivals", bound: "GPU",
      summary: "Unreal Engine 5 hero shooter. Lumen lighting, reflections and ability effects are the main costs; competitive players keep them low for clarity.",
      rows: [
        ["Display Mode", "Fullscreen", "Gives the lowest latency and the most consistent frame pacing."],
        ["Super Resolution", (S) => S.gpu ? mine(upName(S.gpu) + " " + upMode(S)) : "DLSS / FSR / XeSS Quality", "Better image than lowering resolution, for a large FPS gain."],
        ["Frame Generation", "Off", "Adds input latency in a fast competitive game."],
        ["Global Illumination", "SSGI, Low quality", "Lumen GI is the most expensive option; turning GI fully off makes the game look flat."],
        ["Reflection Quality", "Screen Space Reflections, or Off", "Lumen reflections are costly; Off gives the most FPS."],
        ["Shadow Quality", "Low", "Large FPS gain, especially in open maps."],
        ["Effects Quality", "Low", "Cheaper and clearer ability visuals in team fights."],
        ["Texture Quality", (S) => !S.vram ? "Medium on 8 GB, High on 10 GB+" : mine(S.vram >= 10 ? "High" : S.vram >= 8 ? "Medium" : "Low"), "Exceeding VRAM causes stutter rather than lower average FPS."],
        ["NVIDIA Reflex", "On + Boost", "Lowers input lag.", "nvidia"],
        ["V-Sync", "Off", "Use a driver-level cap with VRR instead (see Frame budget)."]
      ] },
    { id: "warzone", slug: "warzone-best-settings", short: "Warzone", genre: "Battle royale",
      where: "Settings → Graphics (Display, Quality and View tabs)",
      intro: "Call of Duty: Warzone has one of the longest graphics menus on PC. A handful of options decide most of your frame rate and stutter, and several popular 'max FPS' recommendations hurt visibility for little gain.",
      faq: [
        ["Why does Warzone stutter after an update?", "The game installs shaders in the background after updates and driver changes. Let the shader installation finish from the main menu before you judge performance."],
        ["What should VRAM Scale Target be?", "Around 70–80. Higher values let the game use almost all your video memory, which can cause stutter or crashes when other apps also need some. If stutter builds up over several matches, lower it."],
        ["What should On-Demand Texture Streaming be set to?", "Minimal for most players. It downloads higher-quality textures while you play, which uses bandwidth and storage and can cause hitches."]
      ],
      name: "Call of Duty: Warzone", bound: "Both",
      summary: "Large-map battle royale that loads both CPU and GPU. Shadows, reflections and texture streaming are where most FPS and stutter come from.",
      rows: [
        ["Display Mode", "Fullscreen Exclusive", "Lowest latency and best frame pacing."],
        ["NVIDIA Reflex Low Latency", "On + Boost", "Lowers input lag.", "nvidia"],
        ["Upscaling / Sharpening", (S) => S.gpu ? mine(upName(S.gpu) + " " + upMode(S)) : "DLSS / FSR / XeSS Quality", "The biggest single FPS gain with little visible loss."],
        ["VRAM Scale Target", "70–80", "Leaves headroom; lower it if stutter builds up over several matches."],
        ["Texture Resolution", (S) => !S.vram ? "Normal on 8 GB, High on 12 GB+" : mine(S.vram >= 12 ? "High" : S.vram >= 8 ? "Normal" : "Low"), "Too high for your VRAM causes stutter."],
        ["On-Demand Texture Streaming", "Minimal", "Fewer hitches from downloading textures mid-match."],
        ["Shadow Quality / Spot Shadows", "Low", "Large FPS gain on every map."],
        ["Screen Space Reflections", "Off", "Costly and adds little in play."],
        ["Ambient Occlusion", "Off", "Costs FPS and darkens areas where players hide."],
        ["Volumetric Quality", "Low", "Expensive and adds haze that hides players."],
        ["Custom Frame Rate Limit", (S) => S.hz ? mine(capFor(S.hz) + " FPS") : "Just below your refresh rate", "Keeps G-SYNC/FreeSync engaged and frame pacing steady."]
      ] },
    { id: "eldenring", slug: "elden-ring-best-settings", short: "Elden Ring", genre: "Action RPG",
      where: "System → Graphics → Quality Settings",
      intro: "Elden Ring is locked to 60 FPS, so the aim is a locked 60 with as few stutters as possible rather than a higher number. A few settings cost far more than they show on screen.",
      faq: [
        ["Can I unlock the frame rate above 60 in Elden Ring?", "Not officially. Third-party unlockers require playing offline with Easy Anti-Cheat disabled, and the game's engine is built around 60 FPS: above it, water physics and some hitboxes are known to behave incorrectly. Most players are better off making 60 steady."],
        ["Why does Elden Ring stutter even on a fast PC?", "Some stutter comes from shader compilation and loading new areas, which settings can't fully remove. Keeping the game on an SSD, updating your graphics driver and turning ray tracing off reduce it."],
        ["Is ray tracing worth it in Elden Ring?", "Rarely. It costs a lot of performance and adds to stutter, while the visual change is subtle in most areas."]
      ],
      name: "Elden Ring", bound: "GPU",
      summary: "Capped at 60 FPS, so the goal is a stable 60 with few stutters. Ray tracing, grass and shadows are the biggest costs.",
      rows: [
        ["Screen Mode", "Fullscreen", "Most consistent frame pacing."],
        ["Auto-detect Best Rendering Settings", "Off", "Lets you set each option yourself."],
        ["Ray Tracing Quality", "Off", "Large cost and more stutter for a subtle change."],
        ["Texture Quality", (S) => !S.vram ? "High on 8 GB+" : mine(S.vram >= 8 ? "High" : S.vram >= 6 ? "Medium" : "Low"), "Little FPS cost if it fits your VRAM."],
        ["Shadow Quality", (S) => S.tier != null && S.tier >= 4 ? mine("High") : "Medium", "One of the heavier options; High looks only slightly better."],
        ["Grass Quality", (S) => S.tier != null && S.tier >= 4 ? mine("High") : "Medium", "Dense grass is expensive in open-world areas."],
        ["Global Illumination Quality", "High", "Lowering it gains little in testing."],
        ["Volumetric Quality", "Medium", "Fog and light shafts are costly at higher settings."],
        ["Anti-Aliasing Quality", "High", "Cheap and removes shimmer."],
        ["Motion Blur", "Off", "Personal preference; off keeps the image clearer."]
      ] },
    { id: "minecraft", slug: "minecraft-best-settings", short: "Minecraft", genre: "Sandbox",
      where: "Options → Video Settings (Java Edition)",
      intro: "Minecraft Java Edition is limited by the CPU and by how many chunks it has to load, not by your graphics card. Render distance matters more than any other setting, and a performance mod helps more than all the rest combined.",
      faq: [
        ["Which mod gives the most FPS in Minecraft Java?", "Sodium, which runs on the Fabric mod loader, rewrites the rendering engine and gives large FPS gains on most PCs. It's widely used and works alongside most other Fabric mods."],
        ["How much RAM should I give Minecraft?", "About 4–6 GB for vanilla or light mods, and 6–8 GB for large modpacks. The launcher's 2 GB default is often too little for recent versions, but giving it much more than you need can cause longer garbage-collection pauses, which show up as stutter."],
        ["Minecraft runs badly on my gaming laptop. Why?", "Java Edition often runs on the integrated graphics. In Settings → System → Display → Graphics, add javaw.exe from your Java install and set it to High performance."]
      ],
      name: "Minecraft", bound: "CPU",
      summary: "Java Edition is CPU-limited. Render distance and a performance mod like Sodium matter far more than graphics options.",
      rows: [
        ["Render Distance", (S) => S.tier == null ? "12 chunks" : mine(S.tier === 0 ? "6–8 chunks" : S.tier === 1 ? "8–10 chunks" : S.tier === 2 ? "12 chunks" : S.tier === 3 ? "16 chunks" : "16–24 chunks"), "The biggest single factor in FPS and stutter."],
        ["Simulation Distance", "6–8 chunks", "Controls mob AI and redstone; lower values reduce CPU load."],
        ["Graphics", "Fast", "Cheaper leaves and transparency."],
        ["Max Framerate", (S) => S.hz ? mine(S.hz + " fps") : "Your refresh rate", "Unlimited wastes power and heat for frames you can't see."],
        ["VSync", "Off", "Use Max Framerate instead for lower latency."],
        ["Clouds", "Fast or Off", "Fancy clouds cost noticeable FPS."],
        ["Biome Blend", "Off or 3x3", "Higher values slow chunk loading."],
        ["Entity Shadows", "Off", "Small gain in busy areas."],
        ["Particles", "Decreased", "Helps in farms and explosions."],
        ["Performance mod", "Sodium (Fabric)", "Large FPS gains on most PCs."],
        ["Allocated RAM", "4–6 GB (6–8 GB for large modpacks)", "Set in the launcher under Installations → More options. Much more can cause stutter."]
      ] }
  ];


  // ---------- laptop brands ----------
  // Menu names vary by model and app version; wording below says "on some models" where that applies.
  const LAPTOPS = [
    { id: "asus", slug: "asus-rog-tuf", name: "ASUS ROG & TUF", short: "ASUS", lines: "ROG Strix, Zephyrus, Flow and TUF Gaming",
      app: "Armoury Crate", appNote: "Preinstalled on ROG and TUF laptops. G-Helper is a popular lightweight, unofficial alternative that controls the same settings.",
      perf: { where: "Armoury Crate → Home → Operating Mode", modes: "Silent, Performance, Turbo and Manual (plus Windows default)", fps: "Turbo", quiet: "Performance or Silent", battery: "Silent" },
      gpu: { where: "Armoury Crate → Home → GPU Mode", modes: "Eco (dedicated GPU off), Standard (hybrid), Optimized (switches automatically) and Ultimate (dedicated GPU only)", dgpu: "Ultimate", hybrid: "Optimized or Standard", eco: "Eco", note: "GPU Mode is on 2022 and newer models. To leave Ultimate, switch to Standard first; changing modes needs a restart. On some systems a switch can trigger a BitLocker recovery prompt, so keep your recovery key handy." },
      battery: { where: "Armoury Crate → Device → Battery Care (MyASUS on some models)", setting: "Battery Care: 60%, 80% or full charge" },
      fans: "Manual mode lets you set fan curves and CPU/GPU power limits on most ROG models.",
      keys: "Fn + F5 cycles operating modes on most ROG and TUF models.",
      tips: ["Keep Armoury Crate and the ASUS System Control Interface driver up to date. Mode switching depends on both.", "If Armoury Crate stops working properly, ASUS's Armoury Crate Uninstall Tool removes it cleanly before you reinstall."] },
    { id: "lenovo", slug: "lenovo-legion-loq", name: "Lenovo Legion & LOQ", short: "Lenovo", lines: "Legion 5, Legion 7, Legion Pro and LOQ",
      app: "Legion Space or Lenovo Vantage", appNote: "Newer Legion and LOQ models use Legion Space; older ones use Lenovo Vantage. Both control the same hardware settings.",
      perf: { where: "Legion Space → Performance, or Vantage → Device → Power → Thermal Mode", modes: "Quiet, Balanced, Performance and Custom", fps: "Performance", quiet: "Balanced or Quiet", battery: "Quiet" },
      gpu: { where: "Legion Space or Vantage → GPU Working Mode", modes: "Hybrid, Hybrid-iGPU Only and dGPU (names vary by model)", dgpu: "dGPU", hybrid: "Hybrid", eco: "Hybrid-iGPU Only", note: "Switching into dGPU mode needs a restart." },
      battery: { where: "Legion Space or Vantage → Power → Conservation Mode", setting: "Conservation Mode, which holds the charge at roughly 60–80% depending on the model" },
      fans: "Custom mode lets you set power limits and fan curves on supported models.",
      keys: "Fn + Q cycles thermal modes.",
      tips: ["On many models Performance and Custom modes are only available while plugged in.", "Rapid Charge and Conservation Mode can't be on at the same time. Turn Conservation Mode off before a trip so the battery fills."] },
    { id: "hp", slug: "hp-omen-victus", name: "HP OMEN & Victus", short: "HP", lines: "OMEN 16, OMEN Transcend, OMEN Max and Victus",
      app: "OMEN Gaming Hub", appNote: "Preinstalled on OMEN and Victus laptops and updated through the Microsoft Store.",
      perf: { where: "OMEN Gaming Hub → Performance Control", modes: "Eco, Balanced and Performance, plus Unleashed on some newer models. Some Victus models only show Performance when OMEN Dynamic Power is on", fps: "Performance or Unleashed", quiet: "Balanced", battery: "Eco" },
      gpu: { where: "OMEN Gaming Hub → Performance Control, or a separate Graphics Switcher section (varies by model)", modes: "Hybrid and Discrete (Advanced Optimus on some models)", dgpu: "Discrete", hybrid: "Hybrid", note: "Needs a restart. Not every Victus model has a graphics switcher." },
      battery: { where: "the BIOS or HP's power settings, depending on the model", setting: "HP's battery care or Adaptive Battery Optimizer setting" },
      fans: "Performance Control offers a Max fan option on many models.",
      keys: "The OMEN key opens OMEN Gaming Hub on OMEN models.",
      tips: ["Keep OMEN Gaming Hub updated from the Microsoft Store. Most mode-switching bugs are fixed there.", "OMEN and Victus laptops draw much of their air from underneath, so a hard surface or stand matters."] },
    { id: "alienware", slug: "dell-alienware", name: "Dell Alienware", short: "Alienware", lines: "Alienware m16, m18, x16 and Alienware 16/18 Area-51",
      app: "Alienware Command Center (AWCC)", appNote: "Preinstalled on Alienware laptops. Recent versions reorganised the menus, so names below may differ slightly on yours.",
      perf: { where: "Alienware Command Center → Modes (or Thermal)", modes: "Battery, Quiet, Balanced, Performance, Max, Overdrive and Custom on recent models (older ones use names like Full Speed and Cool)", fps: "Performance (Overdrive adds little in independent testing and is much louder)", quiet: "Quiet or Balanced", battery: "Battery or Quiet" },
      gpu: { where: "Alienware Command Center, or the BIOS on many models", modes: "Hybrid (Optimus or Advanced Optimus) and Discrete", dgpu: "Discrete", hybrid: "Hybrid", note: "On many models the switch is in the BIOS rather than the app. Changing it needs a restart." },
      battery: { where: "the BIOS or Dell's power settings", setting: "Battery charging mode set to Primarily AC Use" },
      fans: "Custom mode lets you adjust fan speeds and power settings.",
      keys: "Some models have a Stealth Mode shortcut that drops to a quiet, low-power profile; check your model's manual.",
      tips: ["Dell notes that Alienware Command Center can switch games to Performance mode automatically, which runs hotter. Check the active mode after launching a game.", "Update the BIOS through Dell SupportAssist or Dell's support site. Many fan and power fixes arrive that way.", "If modes stop applying, reinstall Alienware Command Center from Dell's support page for your exact model."] },
    { id: "msi", slug: "msi", name: "MSI", short: "MSI", lines: "Raider, Vector, Stealth, Crosshair, Pulse, Katana and Cyborg",
      app: "MSI Center", appNote: "Replaced Dragon Center on older models. Install the version from MSI's support page for your exact model.",
      perf: { where: "MSI Center → Features → User Scenario", modes: "Extreme Performance, Balanced, Silent and Super Battery", fps: "Extreme Performance", quiet: "Balanced or Silent", battery: "Super Battery" },
      gpu: { where: "MSI Center → Features → GPU Switch", modes: "MSHybrid Graphics Mode and Discrete Graphics Mode", dgpu: "Discrete Graphics Mode", hybrid: "MSHybrid Graphics Mode", note: "Needs a restart, and an administrator account on some models. Not every model has a GPU switch." },
      battery: { where: "MSI Center → Features → Battery Master", setting: "Battery Master: Best for Battery, Balanced or Best for Mobility (full charge), or AI Charger to choose automatically" },
      fans: "Extreme Performance lets you choose Auto, Advanced (custom curve) or Cooler Boost fan modes.",
      keys: "The Cooler Boost key, marked with a fan icon on many models, runs the fans at full speed.",
      tips: ["Cooler Boost is loud but useful for checking whether a laptop is being held back by heat.", "Use Super Battery only when unplugged. It caps performance hard."] },
    { id: "acer", slug: "acer-predator-nitro", name: "Acer Predator & Nitro", short: "Acer", lines: "Predator Helios, Predator Triton and Nitro",
      app: "PredatorSense or NitroSense", appNote: "Predator models use PredatorSense and Nitro models use NitroSense. Both are on Acer's support site and the Microsoft Store.",
      perf: { where: "PredatorSense or NitroSense → Mode / Power", modes: "Quiet, Default (Balanced), Performance or Extreme, and Turbo (names vary by model)", fps: "Turbo, or Performance where Turbo isn't offered", quiet: "Quiet or Default", battery: "Quiet" },
      gpu: { where: "PredatorSense or the BIOS, on models with a MUX switch", modes: "Hybrid (Optimus) and Discrete", dgpu: "Discrete", hybrid: "Hybrid", note: "Only some models have a MUX switch. Changing it needs a restart." },
      battery: { where: "PredatorSense (NitroSense on Nitro models)", setting: "Smart Charging, which caps the charge at 80%. Some owners report it not applying, so check the charge level after turning it on" },
      fans: "Custom fan speeds plus a maximum fan option (CoolBoost on some models).",
      keys: "Many Predator models have a Turbo key; Nitro models have a NitroSense key.",
      tips: ["Operating modes are unavailable when unplugged or below 40% battery, so plug in before changing them.", "Turbo mode is designed for plugged-in use and gets loud. Performance is often within a few FPS and much quieter.", "Clean the vents every few months; thin Predator Triton models are especially sensitive to dust."] },
    { id: "razer", slug: "razer-blade", name: "Razer Blade", short: "Razer", lines: "Blade 14, Blade 16 and Blade 18",
      app: "Razer Synapse", appNote: "Synapse controls performance modes, GPU mode, fans and battery on Blade laptops.",
      perf: { where: "Razer Synapse → Performance", modes: "Balanced (default) and Custom, where you set CPU and GPU levels. On battery, usually only Balanced is offered", fps: "Custom with CPU and GPU set to High", quiet: "Balanced", battery: "Balanced" },
      gpu: { where: "Razer Synapse → Performance → GPU Mode, or NVIDIA Control Panel → Manage Display Mode on Advanced Optimus models", modes: "Optimus (hybrid) and NVIDIA GPU only", dgpu: "NVIDIA GPU only (Discrete)", hybrid: "Optimus", note: "Changing GPU mode in Synapse needs a restart." },
      battery: { where: "Razer Synapse → System → Battery", setting: "Battery Health Optimizer, with a charge limit between 50% and 80%" },
      fans: "Manual fan speed control in Synapse.",
      keys: "Blade laptops have no dedicated mode key; change modes in Synapse.",
      tips: ["Blades are thin, so they're especially sensitive to the surface they sit on. Lifting the back a little helps.", "Turn on Battery Health Optimizer if your Blade spends most of its time plugged in."] }
  ];
  const LAPTOP_BY_ID = {};
  LAPTOPS.forEach((l) => { LAPTOP_BY_ID[l.id] = l; });


  // ---------- motherboard brands (desktop BIOS) ----------
  // Paths confirmed against vendor support pages where marked in REVIEW-LOG.md; others are worded "on most boards".
  const BOARDS = [
    { id: "asus", slug: "asus", name: "ASUS", lines: "ROG, TUF Gaming, Prime and ProArt", bios: "UEFI BIOS Utility",
      enter: "Press Delete (or F2) while the PC starts. F7 switches between EZ Mode and Advanced Mode.",
      xmp: "Ai Tweaker → Ai Overclock Tuner → XMP I or XMP II (Intel), EXPO I or EXPO II (AMD; DOCP on older boards). In EZ Mode, use the XMP/EXPO drop-down.",
      rebar: "Advanced → PCI Subsystem Settings → Above 4G Decoding: Enabled, then Re-Size BAR Support: Enabled or Auto.",
      csm: "Boot → CSM (Compatibility Support Module) → Launch CSM: Disabled.",
      fans: "Q-Fan Control (F6 in EZ Mode), or Monitor → Q-Fan Configuration.",
      intel: "Updated BIOS versions apply Intel Default Settings automatically. The Performance Preferences option lets you check or restore it; avoid the Advanced OC Profile unless you know why you want it.",
      flash: "Tool → ASUS EZ Flash 3 Utility. Many boards also have USB BIOS FlashBack, a rear button that flashes from a USB stick.",
      tips: ["Intel Default Settings can be a few percent slower than ASUS's old out-of-the-box limits (up to about 11% on a Core i9-14900K in one test), but it's the stable configuration.", "A BIOS update resets your settings. Re-enable XMP/EXPO and check your fan curves afterwards."] },
    { id: "msi", slug: "msi", name: "MSI", lines: "MEG, MPG, MAG and PRO", bios: "Click BIOS",
      enter: "Press Delete while the PC starts. F7 switches between EZ Mode and Advanced Mode; recent versions can search settings.",
      xmp: "In EZ Mode, click the XMP (Intel) or EXPO (AMD) button, then press F10 to save. MSI recommends EZ Mode for this.",
      rebar: "Settings → Advanced → PCI Subsystem Settings → Above 4G Decoding (called 'Above 4G memory/Crypto Currency mining' on some boards) and Re-Size BAR Support. The location varies by board, so use search if it isn't there.",
      csm: "Settings → Advanced → Windows OS Configuration → BIOS UEFI/CSM Mode: UEFI (on most boards).",
      fans: "Hardware Monitor, where each fan has its own Smart Fan curve.",
      intel: "Recent BIOS versions use Intel's default power settings. On first boot, Click BIOS asks for your cooler type (CPU Cooler Tuning); choose the one that matches your cooler.",
      flash: "M-Flash in the BIOS. Many boards also have a Flash BIOS Button on the rear panel.",
      tips: ["If the PC won't boot after enabling XMP/EXPO, it usually retries with safe settings after a few attempts. If not, clear CMOS using the manual's steps.", "Turn on one change at a time and test, so you know which one causes a problem."] },
    { id: "gigabyte", slug: "gigabyte", name: "Gigabyte", lines: "AORUS, Gaming X, Aero and Eagle", bios: "UEFI DualBIOS",
      enter: "Press Delete while the PC starts. F2 switches between Easy Mode and Advanced Mode.",
      xmp: "In Easy Mode, the XMP/EXPO setting. In Advanced Mode: Tweaker → Extreme Memory Profile (X.M.P.) or EXPO → Profile 1 (names vary by BIOS version).",
      rebar: "Advanced Mode → Settings → Above 4G Decoding: Enabled, then Re-Size BAR Support: Auto.",
      csm: "Boot → CSM Support: Disabled.",
      fans: "Smart Fan 6 (F6) on recent boards; Smart Fan 5 on older ones.",
      intel: "Updated BIOS versions add Intel's default power profiles. Look under Tweaker for the Intel Default Settings option after updating.",
      flash: "Q-Flash (F8 in the BIOS). Many boards also have Q-Flash Plus, a rear button that flashes from a USB stick.",
      tips: ["Recheck Above 4G Decoding and CSM after a reboot; some users find CSM turns itself back on, which disables Resizable BAR.", "BIOS files are specific to each board model and revision. Download from your exact model's support page."] },
    { id: "asrock", slug: "asrock", name: "ASRock", lines: "Taichi, Steel Legend, Phantom Gaming and Pro", bios: "UEFI Setup Utility",
      enter: "Press Delete or F2 while the PC starts. F6 switches between Easy Mode and Advanced Mode on most boards.",
      xmp: "OC Tweaker → DRAM Configuration → Load XMP Setting (Intel) or Load EXPO Setting (AMD) → Profile 1.",
      rebar: "Advanced → Chipset Configuration → Above 4G Decoding: Enabled. Re-Size BAR Support (called C.A.M. on some boards) then appears below it.",
      csm: "Boot → CSM: Disabled.",
      fans: "H/W Monitor, where FAN-Tastic Tuning sets fan curves (on most boards).",
      intel: "Updated BIOS versions add Intel's default power profiles for 13th and 14th gen. Check OC Tweaker after updating.",
      flash: "Tool → Instant Flash. Many boards also have BIOS Flashback, a rear button that flashes from a USB stick.",
      tips: ["Some older boards gained Resizable BAR only through a later (sometimes beta) BIOS. Match the file to your exact model.", "Windows must be installed in UEFI mode on a GPT drive for Resizable BAR to work with CSM off."] }
  ];

  const REVIEWED = "2026-11-28";
  root.FL = { REVIEWED, LAPTOPS, LAPTOP_BY_ID, BOARDS, ITEMS, GROUPS, IMPACT, NAMES, GPUS, GPU_BY_ID, CPUS, CPU_BY_ID, HZ, TIERS, GAMES,
    mine, capFor, isDlss, upName, upMode, rtAdvice, xmpNote, upscaleNote, targetNote, matchGpu };
})(typeof window !== "undefined" ? window : globalThis);
