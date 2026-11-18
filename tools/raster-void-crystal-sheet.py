"""Rasterise the Void Crystal icon sheet to transparent PNG sprite sheets.

Uses the same browser lookup as the headless test harness
(tests/run_page_test.py): CHROME_BIN / BROWSER_BIN, then the usual Chrome,
Chromium and Edge locations. No Python image libraries are needed - the PNGs
are written by Chrome and verified by reading their header and IDAT alpha.

    python tools/raster-void-crystal-sheet.py            # 1024 and 2048
    python tools/raster-void-crystal-sheet.py --only 1024
    CHROME_BIN=/path/to/chrome python tools/raster-void-crystal-sheet.py
"""
import argparse
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHEET = ROOT / "assets" / "void-crystal" / "void-crystal-icons.svg"
OUT_DIR = SHEET.parent
# (device scale, output name). Pixel size comes from the sheet itself, so a
# resized grid (8x7 now) needs no change here.
SIZES = ((1, "void-crystal-sheet-1024.png"), (2, "void-crystal-sheet-2048.png"))


def find_browser():
    """Same lookup order as tests/run_page_test.py."""
    env = os.environ.get("CHROME_BIN") or os.environ.get("BROWSER_BIN")
    candidates = [env] if env else []
    for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome", "msedge"):
        found = shutil.which(name)
        if found:
            candidates.append(found)
    for base in (os.environ.get("PROGRAMFILES"), os.environ.get("PROGRAMFILES(X86)"), os.environ.get("LOCALAPPDATA")):
        if not base:
            continue
        candidates.extend([
            os.path.join(base, "Google", "Chrome", "Application", "chrome.exe"),
            os.path.join(base, "Microsoft", "Edge", "Application", "msedge.exe"),
        ])
    candidates.extend([
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ])
    for candidate in candidates:
        if candidate and os.path.isfile(candidate):
            return candidate
    return None


def sheet_size():
    """The sheet's own pixel size, so the page and window match it exactly."""
    head = SHEET.read_text(encoding="utf-8")[:400]
    width = re.search(r'width="(\d+)"', head)
    height = re.search(r'height="(\d+)"', head)
    if not (width and height):
        raise ValueError("sheet has no width/height attributes")
    return int(width.group(1)), int(height.group(1))


def write_page(work, width, height):
    """A page whose only content is the sheet at its natural pixel size.

    The body stays fully transparent so Chrome's screenshot keeps the alpha
    channel instead of compositing the sheet onto a page colour.
    """
    page = work / f"sheet-{width}x{height}.html"
    page.write_text(
        "<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\">"
        "<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}"
        f"img{{display:block;width:{width}px;height:{height}px}}</style></head><body>"
        f'<img src="{SHEET.as_uri()}" width="{width}" height="{height}" alt="">'
        "</body></html>\n",
        encoding="utf-8")
    return page


def shoot(chrome, page, out, width, height, scale, work):
    args = [
        chrome,
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--no-default-browser-check",
        "--hide-scrollbars",
        "--allow-file-access-from-files",
        "--disable-extensions",
        f"--force-device-scale-factor={scale}",
        f"--window-size={width},{height}",
        # ARGB, so the page background is transparent rather than white.
        "--default-background-color=00000000",
        "--virtual-time-budget=4000",
        f"--user-data-dir={work / f'profile-{width}x{height}-{scale}'}",
        f"--screenshot={out}",
        page.as_uri(),
    ]
    return subprocess.run(args, capture_output=True, text=True, timeout=240)


def png_info(path):
    """Width, height and colour type from the IHDR chunk (no Pillow needed)."""
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError("not a PNG")
    width, height, depth, colour = struct.unpack(">IIBB", data[16:26])
    return data, width, height, depth, colour


def unfilter(raw, width, height, bpp=4):
    """Rebuild scanlines for PNG filter types 0-4 (RGBA, 8-bit)."""
    stride = width * bpp
    out = bytearray()
    prev = bytearray(stride)
    pos = 0
    for _ in range(height):
        kind = raw[pos]
        pos += 1
        line = bytearray(raw[pos:pos + stride])
        pos += stride
        if kind == 1:
            for i in range(bpp, stride):
                line[i] = (line[i] + line[i - bpp]) & 255
        elif kind == 2:
            for i in range(stride):
                line[i] = (line[i] + prev[i]) & 255
        elif kind == 3:
            for i in range(stride):
                left = line[i - bpp] if i >= bpp else 0
                line[i] = (line[i] + ((left + prev[i]) >> 1)) & 255
        elif kind == 4:
            for i in range(stride):
                left = line[i - bpp] if i >= bpp else 0
                up = prev[i]
                diag = prev[i - bpp] if i >= bpp else 0
                p = left + up - diag
                pa, pb, pc = abs(p - left), abs(p - up), abs(p - diag)
                pred = left if (pa <= pb and pa <= pc) else (up if pb <= pc else diag)
                line[i] = (line[i] + pred) & 255
        elif kind != 0:
            raise ValueError(f"unexpected PNG filter {kind}")
        out += line
        prev = line
    return out


def alpha_report(path):
    """Confirm the image really is transparent: decode IDAT and check corners.

    Handles the 8-bit RGBA output Chrome produces for these shots.
    """
    data, width, height, depth, colour = png_info(path)
    if depth != 8 or colour != 6:
        return False, f"unexpected PNG format depth {depth} colour {colour} (want 8/6 RGBA)"
    pos, idat = 8, b""
    while pos < len(data):
        length = struct.unpack(">I", data[pos:pos + 4])[0]
        kind = data[pos + 4:pos + 8]
        if kind == b"IDAT":
            idat += data[pos + 8:pos + 8 + length]
        pos += 12 + length
    pixels = unfilter(zlib.decompress(idat), width, height)
    stride = width * 4
    corners = [
        pixels[3],
        pixels[(width - 1) * 4 + 3],
        pixels[(height - 1) * stride + 3],
        pixels[(height - 1) * stride + (width - 1) * 4 + 3],
    ]
    if any(corners):
        return False, f"corners are not transparent {corners}"
    transparent = pixels[3::4].count(0)
    opaque = pixels[3::4].count(255)
    total = width * height
    return True, (f"corners transparent {corners}, "
                  f"{transparent * 100 // total}% transparent, {opaque * 100 // total}% opaque")


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--only", choices=("1024", "2048"), help="render a single scale")
    parser.add_argument("--check", action="store_true", help="verify existing PNGs without re-rendering")
    args = parser.parse_args()

    if not SHEET.exists():
        print(f"FAIL missing sheet {SHEET.relative_to(ROOT)}", file=sys.stderr)
        return 1

    targets = [t for t in SIZES if not args.only or t[1].endswith(f"{args.only}.png")]
    chrome = None
    if not args.check:
        chrome = find_browser()
        if not chrome:
            print("FAIL no Chrome/Chromium/Edge found; set CHROME_BIN", file=sys.stderr)
            return 2
        print("browser:", chrome)

    ok = True
    width, height = sheet_size()
    print(f"sheet is {width}x{height}")
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        for scale, name in targets:
            out = OUT_DIR / name
            if args.check:
                if not out.exists():
                    print(f"FAIL {name} missing", file=sys.stderr)
                    ok = False
                    continue
            else:
                page = write_page(work, width, height)
                if out.exists():
                    out.unlink()
                result = shoot(chrome, page, out, width, height, scale, work)
                if not out.exists():
                    print(f"FAIL chrome wrote no file for {name}", file=sys.stderr)
                    print(result.stderr[-1500:], file=sys.stderr)
                    return 1
            transparent, note = alpha_report(out)
            _, px_width, px_height, _, _ = png_info(out)
            size_ok = (px_width, px_height) == (width * scale, height * scale)
            print(f"{'PASS' if transparent and size_ok else 'FAIL'} {name} - "
                  f"{px_width}x{px_height} rgba, {note}, {out.stat().st_size} bytes")
            if not (transparent and size_ok):
                ok = False
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
