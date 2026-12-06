<div align="center">

<img src="docs/banner.png" alt="WinterIsComing for GNOME Shell" width="100%">

**Let it snow on your Linux desktop.**
Snow that settles on your windows, snowballs you can roll, snowmen you can build, and fairy lights that twinkle above it all.

[![CI](https://github.com/shivamprasad1001/winter-is-coming-gnome/actions/workflows/ci.yml/badge.svg)](https://github.com/shivamprasad1001/winter-is-coming-gnome/actions/workflows/ci.yml)
[![GNOME Shell](https://img.shields.io/badge/GNOME%20Shell-45--51-4a86cf?logo=gnome&logoColor=white)](#requirements)
[![Wayland and X11](https://img.shields.io/badge/Wayland%20%26%20X11-supported-2ea44f)](#requirements)
[![Version](https://img.shields.io/badge/version-1.1.0-informational)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Install](#-installation) · [Features](#-features) · [Controls](#-controls) · [Architecture](#-architecture) · [Contributing](#-contributing)

</div>

---

## ✨ Overview

**WinterIsComing** is a native GNOME Shell extension that turns your desktop into a small winter scene. It is a Linux port of [yike-shi/WINTER_IS_COMING](https://github.com/yike-shi/WINTER_IS_COMING), rebuilt to run directly inside GNOME Shell on **GNOME 45 to 51**, on both **Wayland and X11**.

Snow drifts across the screen, lands on the titlebars of your open windows and on your bottom dock or screen edge, and flies off in clumps when you move, resize or close a window. Slide your mouse across the snow to roll a snowball, then stack three to make a snowman.

It runs fully offline. No telemetry, no network requests, no downloads.

<p align="center">
  <img src="docs/hero.gif" alt="Snow falling and settling on windows, with fairy lights and a snowman" width="820">
</p>

<p align="center">
  <img src="docs/snow-on-windows.png" width="520" alt="Snow settling on windows and the dock">
  <img src="docs/snowman.png" width="260" alt="A snowman built from three snowballs">
</p>

<p align="center"><sub>Illustrations of the experience, drawn for this README (not live screenshots).</sub></p>

## 🎁 Features

| | Feature | What it does |
|---|---|---|
| 🌨 | **Desktop snowfall** | Three depth layers with gusty wind and gentle sway for a natural parallax feel. |
| 🪟 | **Window and dock interaction** | Snow piles on window titlebars (hidden correctly behind front windows) and on the bottom dock or screen edge. It flings off as clumps when windows move, resize or close. |
| ⚪ | **Snowballs** | Slide the mouse sideways over snow to roll a ball. Push balls into each other, or click and drag to carry and throw them. |
| ⛄ | **Snowmen** | Stack three balls to build a snowman with coal eyes, a carrot nose, a smile, a red scarf, buttons and stick arms. |
| ✨ | **Fairy lights** | Twinkling coloured bulbs on a swinging wire along the top of every window. |
| 🧊 | **Frozen window edges** | A calm frosted-glass rim with fine grain slowly fades in around your windows, with glints and small icicles along the bottom edge. Hidden behind windows in front and skipped for fullscreen. Drawn once into a cached layer and animated with opacity, so it costs almost nothing while idle. |
| 🎵 | **Local music** | Pick an audio file already on your device and control it from the top bar. File, autoplay and volume are remembered. |
| ⚡ | **Low overhead** | GPU-batched `Cogl.Texture2D` sprites for flakes and bulbs, plus dirty-checked narrow Cairo strips for snow piles and snowballs. |
| 🧩 | **Native integration** | Top-bar menu, GTK4 / Libadwaita preferences, GSettings persistence, and automatic hiding during the Overview and lock screen. |
| 🔒 | **Offline by design** | Zero telemetry and zero network requests. |

## 🆕 What is new in the GNOME version

Compared with the original macOS and Windows app, this port adds:

- **Native GNOME Shell extension** that runs inside the shell, not as a separate app.
- **Wayland and X11 support** across GNOME Shell 45 to 51.
- **Top-bar ❄ menu** to control snowfall, fairy lights and music.
- **GTK4 / Libadwaita preferences** in the GNOME Extensions app.
- **GSettings persistence** with automatic hiding during the Overview and lock screen.
- **Linux-native tooling**: install, uninstall and build scripts plus a Makefile.
- **Automated checks**: syntax and schema checks, GJS tests, packaging checks and a GitHub Actions workflow.
- **Local music player** that plays only a file you choose.

## 📋 Requirements

| Requirement | Details |
|---|---|
| GNOME Shell | `45` to `51` (tested on GNOME Shell `50.3` Wayland) |
| CLI tools | `gnome-extensions`, `glib-compile-schemas` |
| Dev tools (only for `make check`) | `gjs`, `node` |
| Music (optional) | GStreamer introspection bindings and audio plugins from your distribution. If missing, snow still works and the music controls stay unavailable. |

## 🚀 Installation

### Quick install

```bash
curl -fsSL https://raw.githubusercontent.com/shivamprasad1001/winter-is-coming-gnome/main/scripts/install.sh | bash
```

The installer enables the extension automatically by adding it to `enabled-extensions`.

> **Wayland note:** on a first install, GNOME Shell only indexes new extension folders at session start. Log out and back in, and the snow will begin falling on its own.

### From source

```bash
git clone https://github.com/shivamprasad1001/winter-is-coming-gnome.git
cd winter-is-coming-gnome
make install
```

### Uninstall

```bash
# Remove the extension, keep your settings
./scripts/uninstall.sh

# Remove the extension and reset GSettings
./scripts/uninstall.sh --purge
```

Or without cloning:

```bash
curl -fsSL https://raw.githubusercontent.com/shivamprasad1001/winter-is-coming-gnome/main/scripts/uninstall.sh | bash
```

## 🎮 Controls

Click the **❄** indicator in the GNOME top bar.

| Menu item | Action |
|---|---|
| **Pause snow / Resume snow** | Stop or restart the snowfall. |
| **Snow amount** | `Light` (80) · `Medium` (160) · `Heavy` (320) flakes. |
| **Fairy lights ✨** | Toggle the lights on window tops. |
| **Frozen window edges 🧊** | Toggle the frost on window edges. |
| **Play selected song / Pause music / Stop music** | Control your chosen local audio track. |
| **Clear snow** | Remove all piled snow and snowballs. |
| **How to play** | Open the quick tips dialog. |
| **Preferences** | Open the GNOME Extensions settings. |
| **Quit** | Disable the extension. |

### How to play

1. **Roll** a snowball by sliding the mouse sideways across settled snow.
2. **Push** balls into each other, or **click and drag** to carry and throw them.
3. **Stack three** balls to raise a snowman.
4. **Move a window** to watch its snow fly off in clumps.

### Music

Open **Preferences**, find the **Mr. Snowman music** section, then choose a local audio file, toggle autoplay and set the volume. The player never downloads a track and never contacts an online source. You select or clear the file yourself.

## 🏗 Architecture

```
.
├── extension.js              # Shell lifecycle, window tracking, pointer grab
├── prefs.js                  # GTK4 / Libadwaita preferences UI
├── metadata.json             # Extension metadata
├── stylesheet.css            # Top-bar and dialog styles
├── lib/
│   ├── snowWorld.js          # Pure JS physics: flakes, piles, occlusion, snowballs, lights
│   ├── renderer.js           # Cairo renderer for piles, light wires and snowballs
│   ├── gpuSprites.js         # Cogl.Texture2D + Clutter.Effect GPU sprite batcher
│   ├── indicator.js          # Top-bar menu, music controls, How-to-Play dialog
│   └── musicPlayer.js        # Local GStreamer playback
├── schemas/
│   └── org.gnome.shell.extensions.winter-is-coming.gschema.xml
├── scripts/
│   ├── install.sh            # Pack and install the extension bundle
│   ├── uninstall.sh          # Disable and remove (--purge resets GSettings)
│   └── check.sh              # Syntax, schema, unit test and pack checks
├── tests/
│   └── test_snow_world.js    # GJS unit and Cairo rendering tests
├── Makefile
└── .github/workflows/ci.yml
```

**Design in one paragraph:** the simulation in `snowWorld.js` is pure JavaScript with no shell dependencies, which keeps it unit-testable. Rendering is split in two: a GPU sprite batcher handles the many small, repeated shapes (flakes and bulbs), while Cairo draws only the narrow strips that change (snow piles, light wires, snowballs). Dirty checking keeps redraw cost low.

## 🛠 Development

```bash
make check    # JS syntax check, schema compile, GJS tests, bundle pack
make test     # Run GJS unit and Cairo rendering tests
make build    # Build dist/winter-is-coming@linux.shell-extension.zip
make clean    # Remove dist/
```

To watch shell logs while developing:

```bash
journalctl -f -o cat /usr/bin/gnome-shell
```

## 🩹 Troubleshooting

| Problem | Try this |
|---|---|
| No snow after first install on Wayland | Log out and back in so GNOME Shell indexes the new extension. |
| Music controls are unavailable | Install the GStreamer introspection bindings and audio plugins for your distribution. Snowfall works without them. |
| Want a clean slate | Use **Clear snow** from the menu, or run `./scripts/uninstall.sh --purge` to reset settings. |

## 🤝 Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, run `make check` before opening a PR, and see [SECURITY.md](SECURITY.md) for reporting vulnerabilities. Release history lives in [CHANGELOG.md](CHANGELOG.md).

## 🙏 Credits

The original macOS and Windows app and the desktop snow simulation design are by **Shi Yike** ([yike-shi/WINTER_IS_COMING](https://github.com/yike-shi/WINTER_IS_COMING)). This repository is an independent GNOME Shell port with Linux-specific additions.

## 📄 License

Released under the [MIT License](LICENSE).

<div align="center">

*Winter is coming. Your desktop is ready.* ❄

</div>
