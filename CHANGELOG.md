# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

## [1.1.0] - 2026-12-06

### Added
- Frozen window edges: a calm, frosted-glass rim with fine grain, soft corner glow, glints, and small icicles hanging from each window's bottom edge slowly fades in around open windows. Toggle it from the ❄ menu or Preferences (`frost-edges` setting, off by default). Hidden behind windows in front, skips fullscreen windows, and works independently of the snow-on-windows setting.

### Fixed
- Restored `_syncPilesAndWires` in `extension.js` so the 24 fps frame timer no longer stops on the first frame, and ensured snowfall, snowballs, and fairy lights continue updating when `frost-edges` is on and `snow-on-windows` is off.
- Consolidated per-window frost into a single cached `St.DrawingArea` actor with static glints, removed per-frame allocations and property updates when idle, reused occlusion objects, and debounced window resize rebuilds by 300 ms.
- Stabilized the `Moving window clears its snow pile` unit test and added regression tests for idle frost dirtiness and resize debouncing.

## [1.0.0] - 2026-11-27

### Added
- Native GNOME Shell extension (`GNOME 45–51`, Wayland & X11) porting [yike-shi/WINTER_IS_COMING](https://github.com/yike-shi/WINTER_IS_COMING).
- Three-layer snowfall simulation with gusty wind, window-top and dock/ground snow piles, occlusion behind front windows, and snow flinging when moving/resizing/closing windows.
- Interactive snowball rolling, chain pushing, click-and-drag carrying/throwing, and 3-ball snowman stacking (coal eyes, carrot nose, smile, red scarf, buttons, stick arms).
- Animated twinkling fairy lights with damped swing and left-to-right reveal along open windows.
- Top-bar `❄` menu indicator, welcome guide dialog, GSettings schema (`org.gnome.shell.extensions.winter-is-coming`), and GTK4/Libadwaita preferences window (`prefs.js`).
- GPU-batched `Cogl.Texture2D` sprite rendering (`lib/gpuSprites.js`) and dirty-checked narrow Cairo strips (`lib/renderer.js`) to keep idle CPU low.
- Unit tests (`tests/test_snow_world.js`), `Makefile`, install/uninstall/check scripts, and GitHub Actions CI.
