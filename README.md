# Safari Picture in Picture

A Safari extension that pops any video on a web page into a floating Picture in Picture window.

## Features

- **Hover button** on every video (top-right corner), even when the player covers the video with its own overlays.
- **Toolbar button** that picks the main video: the playing one first, otherwise the largest one on screen. Click again to close PiP.
- **Keyboard shortcut:** ⌥⇧P.
- Re-enables PiP on sites that turn it off (for example YouTube).
- If Safari requires a click on the page itself, a "Click to open Picture in Picture" button appears.

## Project layout

| Path | What it is |
| --- | --- |
| `extension/` | The web extension source: manifest, scripts, CSS, icons |
| `PiP/` | Xcode project for the macOS host app that packages the extension for Safari |
| `tools/icons.swift` | Script that draws the icons |

## Building

1. Open `PiP/PiP.xcodeproj` in Xcode.
2. Under **Signing & Capabilities**, set **Team** to your own team on both the **PiP** and **PiP Extension** targets.
3. Build and run. Copy the built `PiP.app` into `/Applications` and launch it once.
4. In Safari, go to **Settings → Extensions** and enable **Picture in Picture**.

Edits go in `extension/`. Copy the changed files into `PiP/PiP Extension/Resources/` before rebuilding.

To regenerate the icons:

```bash
swift tools/icons.swift extension/images
```

## AI declaration

This project was built with the help of Claude (Anthropic), an AI assistant, which wrote most of the code under my direction. I reviewed, tested and published it.
