# Review log

Each review lists what was checked, what changed and the sources used. Only changes backed by a vendor source or consistent independent reporting are made; anything that couldn't be confirmed is worded as "on some models" or "names vary".

## 28 November 2026

### Corrected
| Area | Was | Now | Source |
| --- | --- | --- | --- |
| Intel 13th/14th gen stability fix | Microcode 0x12B | 0x12F (May 2025) is current; microcode can't repair already-degraded chips; warranty claims go via Intel (boxed) or the seller (tray/prebuilt) | [Tom's Hardware](https://www.tomshardware.com/pc-components/cpus/raptor-lake-instability-saga-continues-as-intel-releases-0x12f-update-to-fix-vmin-instability), [Notebookcheck](https://www.notebookcheck.net/Intel-has-yet-another-microcode-for-13th-14th-gen-CPU-instability-issues.1013814.0.html), [Intel](https://community.intel.com/t5/Blogs/Tech-Innovation/Client/Intel-Core-13th-and-14th-Gen-Desktop-Instability-Root-Cause/post/1688503) |
| RTX 50 frame generation | Up to 4x | Up to 4x, and up to 6x / Dynamic Multi Frame Generation with DLSS 4.5; newest DLSS Super Resolution model available to all RTX cards via the NVIDIA app | [NVIDIA](https://nvidia.com/en-us/geforce/news/dlss-4-5-dynamic-multi-frame-gen-6x-2nd-gen-transformer-super-res) |
| RX 7000 upscaling | FSR only | FSR 4.1 (ML upscaler) on RX 7000 desktop cards with Adrenalin 26.6.2+ | [Tom's Hardware](https://www.tomshardware.com/pc-components/gpu-drivers/amd-brings-official-fsr-4-1-support-to-rx-7000-series-gpus-int8-model-now-available-in-300-games-rdna-3-apus-also-getting-fsr-4-1-soon), [Guru3D](https://guru3d.com/story/amd-has-expanded-fsr-41-support-to-radeon-rx-7000-gpus/) |
| ASUS GPU Mode | Restart note only | 2022+ models; leave Ultimate via Standard; possible BitLocker prompt | [ASUS](https://www.asus.com/support/faq/1043747/) |
| Lenovo GPU modes | Hybrid / Hybrid-Auto / dGPU; LED colours | Hybrid, Hybrid-iGPU Only, dGPU; unverified LED colours removed | [Lenovo Legion user guide](https://download.lenovo.com/manual/legion7_16_7/user_guide/en/explore_GPUMode.html) |
| HP OMEN modes | Graphics switcher under Performance Control | Location varies by model; some Victus need OMEN Dynamic Power for Performance mode | [HP](https://www.hp.com/us-en/tech-takes/gaming/how-to/hp-omen-graphics-settings-hybrid-discrete-mode.html), [HP Support Community](https://h30434.www3.hp.com/t5/Gaming-Notebooks/Performance-mode-is-missing/m-p/9524240) |
| Alienware modes | Quiet … Overdrive, Battery Stretch | Battery, Quiet, Balanced, Performance, Max, Overdrive, Custom; Performance recommended over Overdrive; AWCC auto-Performance note | [Dell](https://www.dell.com/support/kbdoc/en-us/000277861/alienware-control-center-causes-systems-to-run-in-high-performance-mode-instead-of-balanced-mode?lang=en), [Notebookcheck](https://www.notebookcheck.net/Loud-Overdrive-mode-on-the-Alienware-16X-Aurora-is-not-worth-the-small-gains-in-performance.1086435.0.html) |
| MSI Battery Master | Percentages per mode | Mode names plus AI Charger (percentages unconfirmed, removed); admin account note for GPU Switch | [MSI](https://www.msi.com/support/technical_details/NB_%20SW_MSI_Center) |
| Acer charge limit | "Charge limit (80%)" | Smart Charging (80%); modes unavailable unplugged or below 40% | [Acer manual](https://www.manualslib.com/manual/3242507/Acer-Pt315-53.html?page=50), [Acer Community](https://community.acer.com/en/discussion/725890/why-my-predator-neo-16-stays-at-100-percent-even-with-smart-aging) |
| Razer Synapse | Silent/Balanced/Performance/Custom | Balanced and Custom; Advanced Optimus switch in NVIDIA Control Panel; Battery Health Optimizer 50–80% | [Razer](https://mysupport.razer.com/app/answers/detail/a_id/9681), [Razer](https://mysupport.razer.com/app/answers/detail/a_id/13789), [Razer](https://mysupport.razer.com/app/answers/detail/a_id/5421) |
| Apex Texture Streaming Budget | Fixed option names by VRAM | Pick by the VRAM shown on each option (labels differ by build) | [EA Forums](https://forums.ea.com/discussions/apex-legends-feedback-en/texture-streaming-budget-options/12074233) |
| Warzone | VRAM Scale Target 80–90; On-Demand Texture Streaming Off | 70–80; Minimal | [setup.gg](https://www.setup.gg/game/warzone/best-settings/), [Beebom](https://beebom.com/call-of-duty-black-ops-7-pc-settings/amp/) |
| Marvel Rivals | GI lowest; Reflections Low | SSGI Low; Screen Space Reflections or Off | [Kotaku](https://kotaku.com/marvel-rivals-pc-windows-steam-frame-rate-settings-1851736768), [Dexerto](https://dexerto.com/gaming/best-marvel-rivals-pc-settings-for-higher-fps-3000204) |
| Valorant | Multithreaded Rendering On | On for CPUs with 8+ threads; added Experimental Sharpening Off | [Riot Games](https://support.riotgames.com/en-us/valorant/support-tools/multithreaded-rendering), [PC Gamer](https://www.pcgamer.com/valorant-settings/) |

### Confirmed, no change
- Intel Graphics Software has replaced Arc Control ([Intel](https://www.intel.com/content/www/us/en/support/articles/000100501.html)).
- Frame cap formula `Hz − Hz²/3600` matches observed NVIDIA Reflex caps (59 @ 60 Hz, 116 @ 120 Hz, 138 @ 144 Hz, 224 @ 240 Hz) ([Blur Busters](https://www.blurbusters.com/gsync/gsync101-input-lag-tests-and-settings/14/)).
- ASUS Armoury Crate operating modes; MSI Center User Scenario and GPU Switch; Lenovo Fn + Q.

### Not re-checked this round
CS2, Fortnite, Cyberpunk 2077, Elden Ring and Minecraft settings; HP and ASUS battery charge-limit menus; Alienware and Acer graphics switch locations (already worded as varying by model).
