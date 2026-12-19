# Pro-54

Public FIN-DSP redistribution of the open-source **Pro-54** synthesizer by
[Cmajor Software Ltd](https://cmajor.dev), taken verbatim from the official
Cmajor repository (`examples/patches/Pro54` in
https://github.com/cmajor-lang/cmajor).

Pro-54 is a Cmajor port of the classic Native Instruments Pro-53 synth
(itself an emulation of the Sequential Prophet-5), including its original
preset bank. The DSP is a fairly direct port of a never-released internal
C++ port of the original synth; the GUI was recreated in HTML/JavaScript
using mostly salvaged low-res bitmaps.

## Downloads

See [Releases](../../releases) for Linux and Windows builds (VST3 +
standalone where the build succeeds, otherwise the Cmajor patch bundle).
You can also load `Pro54.cmajorpatch` directly in the Cmajor plugin or
play it with the `cmaj` command-line tool.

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

## Skin

Updated FIN-DSP/CTPVerse GUI: the original Prophet-5/Pro-53 bitmap skin
(background, knobs, buttons, wheels, digits) has been removed from this
distribution and replaced with a CSS-drawn interface. A skin selector in
the panel offers the FIN-DSP and CTPVerse skins plus 66 CTPVerse site
themes extracted from the site CSS (68 skins total), persisted locally.
