import argparse
import os
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory


SOURCE = Path(__file__).resolve().parent
HTML_FILES = ("Randomizador-Boundless.html", "actualizar.html")
HOOKS = {
    "219acd6": "captureRadarRememberGame",
    "219d5a2": "captureRadarInit",
    "219d5f6": "captureRadarFree",
}


def run(llvm_bin, tool, *args):
    executable = str(llvm_bin / (tool + (".exe" if os.name == "nt" else ""))) if llvm_bin else tool
    return subprocess.check_output([executable, *map(str, args)], text=True)


def replace_once(data, pattern, replacement):
    result, count = re.subn(pattern, replacement, data)
    if count != 1:
        raise ValueError(f"Expected one HTML marker for {pattern.decode()}, found {count}")
    return result


def embed(data, payload, symbols):
    data = replace_once(data, rb'const CAPTURE_RADAR_CODE="[a-f0-9]+";',
                        b'const CAPTURE_RADAR_CODE="' + payload.hex().encode() + b'";')
    data = replace_once(data, rb'wipePointer=0x[0-9a-f]+-CAPTURE_RADAR_ADDRESS',
                        f'wipePointer=0x{symbols["captureRadarWipeRecord"]:08x}-CAPTURE_RADAR_ADDRESS'.encode())
    for address, symbol in HOOKS.items():
        pattern = fr'(\[0x{address},"[0-9a-f]+",)0x[0-9a-f]+'.encode()
        target = f"0x{symbols[symbol]:08x}".encode()
        data = replace_once(data, pattern, lambda match: match[1] + target)
    return data


def main():
    parser = argparse.ArgumentParser(description="Build the ARM9 capture radar and embed it in both HTML tools.")
    parser.add_argument("--llvm-bin", type=Path, help="LLVM bin directory when LLVM is not on PATH")
    args = parser.parse_args()
    with TemporaryDirectory() as tmp:
        obj, elf, binary = [Path(tmp) / f"radar.{ext}" for ext in ("o", "elf", "bin")]
        run(args.llvm_bin, "clang", "--target=armv5te-none-eabi", "-mthumb", "-Os", "-ffreestanding",
            "-fno-unwind-tables", "-Wall", "-Wextra", "-Werror", "-c", SOURCE / "radar-captura.c", "-o", obj)
        run(args.llvm_bin, "ld.lld", "-T", SOURCE / "radar-captura.ld", "--entry=captureRadarInit", obj, "-o", elf)
        run(args.llvm_bin, "llvm-objcopy", "-O", "binary", elf, binary)
        nm = run(args.llvm_bin, "llvm-nm", "--numeric-sort", elf)
        symbols = {name: int(address, 16) for address, _, name in map(str.split, nm.splitlines())}
        payload = binary.read_bytes()

    if symbols["captureRadarRememberGame"] != 0x021a0ac0 or len(payload) > 0x1060:
        raise ValueError("Radar payload exceeds its overlay allocation")
    files = [SOURCE.parent / name for name in HTML_FILES]
    outputs = [embed(p.read_bytes(), payload, symbols) for p in files]
    for path, output in zip(files, outputs):
        path.write_bytes(output)


if __name__ == "__main__":
    main()
