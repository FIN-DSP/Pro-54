#!/usr/bin/env python3
"""Re-embed gui/index.js into the cmaj-generated native plugin sources.

The native VST3 builds compile native/{2d,photo}/cmajor_plugin.cpp, which
carries the patch GUI as a byte array (gui_index_js) plus a file table with
its size, and the patch manifest as an escaped string. After editing
gui/index.js (or photo/gui/index.js), run this instead of regenerating with
cmaj, then rebuild. Also syncs the manifest view height to 576 (762x384
panel at 1.5x; the old 537 clipped the keyboard).
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

EDITIONS = [
    (ROOT / "gui/index.js", ROOT / "native/2d/cmajor_plugin.cpp"),
    (ROOT / "photo/gui/index.js", ROOT / "native/photo/cmajor_plugin.cpp"),
]


def embed(gui_path: pathlib.Path, cpp_path: pathlib.Path) -> None:
    data = gui_path.read_bytes()
    cpp = cpp_path.read_text()

    # Emit bytes >127 as signed char values: a raw 226 in a const char[]
    # brace-initialiser is a narrowing conversion, which MSVC rejects
    # (error C2398, Dec 19 2026 Tecra build). Same bytes, legal literals.
    lines = []
    for i in range(0, len(data), 60):
        lines.append("        " + ",".join(
            str(b - 256 if b > 127 else b) for b in data[i:i + 60]) + ",")
    array = ("    static constexpr const char gui_index_js[] = {\n"
             + "\n".join(lines) + "\n        0 };")
    cpp, n = re.subn(
        r"    static constexpr const char gui_index_js\[\] = \{[-\d,\s]+\};",
        lambda _: array, cpp, count=1)
    assert n == 1, f"gui_index_js array not found in {cpp_path}"

    cpp, n = re.subn(
        r'(File \{ "gui/index\.js", std::string_view \(gui_index_js, )\d+(\) \})',
        lambda m: m.group(1) + str(len(data)) + m.group(2), cpp, count=1)
    assert n == 1, f"gui/index.js file-table entry not found in {cpp_path}"

    cpp = cpp.replace(r'\"height\": 537', r'\"height\": 576')
    cpp_path.write_text(cpp)

    # verify: decode the array back and compare byte-for-byte
    m = re.search(r"gui_index_js\[\] = \{([-\d,\s]+)\};", cpp)
    decoded = bytes(int(x) & 0xFF
                    for x in re.findall(r"-?\d+", m.group(1)))[:-1]  # trailing NUL
    assert decoded == data, f"roundtrip mismatch for {cpp_path}"
    print(f"{cpp_path.relative_to(ROOT)}: embedded {len(data)} bytes from "
          f"{gui_path.relative_to(ROOT)}, roundtrip OK")


if __name__ == "__main__":
    for gui, cpp in EDITIONS:
        embed(gui, cpp)
