# Pro-54

<p align="center">
  <img src="docs/docs-render-fin-dsp.png" alt="Pro-54 2D Edition — FIN-DSP skin" width="900">
</p>
<p align="center"><em>Pro-54 — 2D Edition · flat CSS-drawn panel · FIN-DSP skin · 68 FIN-DSP/CTPVerse themes</em></p>

<p align="center">
  <img src="photo/docs/pro-54-photo-fin-dsp.png" alt="Pro-54 Photo Edition — FIN-DSP skin" width="900">
</p>
<p align="center"><em>Pro-54 — Photo Edition · photo-realistic panel, knobs and keys · FIN-DSP skin · 70 skins</em></p>

<p align="center">
  <img src="photo/docs/pro-54-photo-porcelain-face.png" alt="Pro-54 Photo Edition — Porcelain Teardrop Face skin" width="900">
</p>
<p align="center"><em>Pro-54 — Photo Edition · Porcelain Teardrop Face artwork skin</em></p>

Public FIN-DSP redistribution of the open-source **Pro-54** synthesizer by
[Cmajor Software Ltd](https://cmajor.dev), taken verbatim from the official
Cmajor repository (`examples/patches/Pro54` in
https://github.com/cmajor-lang/cmajor).

Pro-54 is a Cmajor port of the classic Native Instruments Pro-53 synth
(itself an emulation of the Sequential Prophet-5), including its original
preset bank. The DSP is a fairly direct port of a never-released internal
C++ port of the original synth; the GUI was recreated in HTML/JavaScript
using mostly salvaged low-res bitmaps.

## Two editions — same synth, completely different skins

This repository deliberately keeps **two editions of the same batch**
side by side. The DSP, preset bank and all 73 bound controls are
identical; what differs completely is the skin aesthetic:

- **2D edition** (repository root, release
  [v1.0.0](https://github.com/FIN-DSP/Pro-54/releases/tag/v1.0.0)) —
  flat CSS-drawn interface with the FIN-DSP/CTPVerse skin selector
  (68 themes). Light, clean, vector-flat.
- **[Photo edition](photo/)** (release
  [v1.1.0-photo](https://github.com/FIN-DSP/Pro-54/releases/tag/v1.1.0-photo)) —
  photo-realistic panel: photographic knurled knobs, machined caps,
  bevelled buttons, recessed wheels, brushed metal, photo-grade
  ivory/ebony keys, plus the **Porcelain Teardrop Face** and **Porcelain Teardrop Face II** (Delay-centred repositioning, original Face kept) artwork skin
  (70 skins total).

We kept both because the two looks serve different players: some want a
flat, fast, themeable 2D panel; others want the instrument to look like
hardware on the desk. Neither replaces the other.

## Downloads

2D edition:
[Linux](releases/Pro-54-linux-x64.zip) ·
[Windows](releases/Pro-54-windows-x64.zip) ·
[Release v1.0.0](https://github.com/FIN-DSP/Pro-54/releases/tag/v1.0.0)

Photo edition:
[Linux](releases/Pro-54-photo-linux-x64.zip) ·
[Windows](releases/Pro-54-photo-windows-x64.zip) ·
[Release v1.1.0-photo](https://github.com/FIN-DSP/Pro-54/releases/tag/v1.1.0-photo)

**Native VST3 builds (compiled, Dec 19 2026):**
2D [Linux VST3](releases/Pro-54-2D-linux-x64-vst3.zip) ·
[Windows VST3](releases/Pro-54-2D-windows-x64-vst3.zip) ·
Photo [Linux VST3](releases/Pro-54-Photo-linux-x64-vst3.zip) ·
[Windows VST3](releases/Pro-54-Photo-windows-x64-vst3.zip)
Copy the `.vst3` folder to your VST3 folder
(`C:\Program Files\Common Files\VST3\` on Windows, `~/.vst3/` on
Linux) and rescan. Windows needs the Edge WebView2 runtime; Linux
needs GTK3 + WebKitGTK 4.1.

The other bundles are Cmajor patch releases: load `Pro54.cmajorpatch`
in the Cmajor plugin or play it with the `cmaj` command-line tool.

## License

GPLv3 (or later). See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
All source files retain their original Cmajor Software Ltd copyright and
GPLv3 headers. This redistribution is made under the GPLv3 option of
Cmajor's dual GPLv3/Commercial licensing; no commercial license is claimed.

## Trademarks / affiliation

This project is **not affiliated with, endorsed by, or sponsored by**
Native Instruments or Sequential. "Pro-53" is a trademark of Native
Instruments; "Prophet-5" is a trademark of Sequential. Those names are
used here only descriptively to identify what the original instrument
emulated. FIN-DSP is not the author of Pro-54; credit belongs to
Cmajor Software Ltd and the original authors.

## Skin (2D edition)

Updated FIN-DSP/CTPVerse GUI: the original Prophet-5/Pro-53 bitmap skin
(background, knobs, buttons, wheels, digits) has been removed from this
distribution and replaced with a CSS-drawn interface. A skin selector in
the panel offers the FIN-DSP and CTPVerse skins plus 66 CTPVerse site
themes extracted from the site CSS (68 skins total), persisted locally.
