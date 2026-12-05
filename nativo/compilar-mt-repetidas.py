import argparse
import os
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory


def main():
    parser = argparse.ArgumentParser(description="Compila el comando ARM de MT repetidas.")
    parser.add_argument("--llvm-bin", type=Path, help="Carpeta bin de LLVM si las herramientas no están en PATH")
    args = parser.parse_args()
    directory = Path(__file__).resolve().parent

    def run(tool, *values):
        executable = str(args.llvm_bin / (tool + (".exe" if os.name == "nt" else ""))) if args.llvm_bin else tool
        subprocess.run([executable, *map(str, values)], check=True)

    with TemporaryDirectory() as temp:
        obj, elf, binary = (Path(temp) / f"mt.{ext}" for ext in ("o", "elf", "bin"))
        run("clang", "--target=armv5te-none-eabi", "-mthumb", "-Os", "-ffreestanding",
            "-fno-unwind-tables", "-Wall", "-Wextra", "-Werror", "-c", directory / "mt-repetidas.c", "-o", obj)
        run("ld.lld", "--entry=RerollMachineReward", "--image-base=0", "-Ttext=0", obj, "-o", elf)
        run("llvm-objcopy", "--only-section=.text", "-O", "binary", elf, binary)
        payload = binary.read_bytes()

    if not payload or payload.count(bytes.fromhex("decafade")) != 1:
        raise ValueError("No se reconoce la referencia a la tabla de objetos")
    path = directory.parent / "fuente" / "comun" / "15-mt-de-campo.js"
    data, matches = re.subn(rb'const TM_DUPLICATE_CODE="[0-9a-f]*";',
                           b'const TM_DUPLICATE_CODE="' + payload.hex().encode() + b'";', path.read_bytes())
    if matches != 1:
        raise ValueError(f"No se reconoce el marcador de código en {path.name}")
    path.write_bytes(data)
    subprocess.run([sys.executable, directory.parent / "construir.py"], check=True)


if __name__ == "__main__":
    main()
