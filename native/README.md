# Pro-54 native VST3 build

Both editions (2D + Photo) as native VST3 plugins, generated from the
Cmajor patch source in this repository with
`cmaj generate --target=juce` (cmaj 1.0.3209) and combined into one
CMake project.

- `2d/cmajor_plugin.cpp` — generated from `../Pro54.cmajorpatch`
- `photo/cmajor_plugin.cpp` — generated from `../photo/Pro54.cmajorpatch`
- `include/` — Cmajor + choc headers the generated code needs
- The DSP source itself is `../Pro54.cmajor`, from upstream
  `cmajor-lang/cmajor` `examples/patches/Pro54/Pro54.cmajor`, with one
  FIN-DSP addition: CC 120/123 (all sound / notes off) calls `panic()`,
  wired to the panel PANIC button. The generated `cmajor_plugin.cpp`
  files carry the same change (`Engine__panic`), hand-mirrored.

## Windows (MSVC)

```powershell
cmake -S . -B build -A x64 -DJUCE_PATH=C:/JUCE/JUCE-master
cmake --build build --config Release -j 4
```

Bundles land in `build/Pro54_artefacts/Release/VST3/Pro54.vst3` and
`build/Pro54Photo_artefacts/Release/VST3/Pro54Photo.vst3`.
Copy each `.vst3` folder into
`C:\Program Files\Common Files\VST3\FIN-DSP\` and rescan in the DAW.
The GUI needs the Microsoft Edge WebView2 runtime (standard on
Windows 10/11).

## Linux

Needs gtk+-3.0 and webkit2gtk (4.1 or 4.0) development packages.

```sh
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DJUCE_PATH=/path/to/JUCE
cmake --build build -j 4
```

Copy each `.vst3` bundle to `~/.vst3/` and rescan.
