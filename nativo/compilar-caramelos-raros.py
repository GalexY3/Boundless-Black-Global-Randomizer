import argparse
import os
import re
import struct
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory


EXPORTS = (
    "CandyPick", "CandySelectFrame", "CandyDebit", "CandyLevelDone",
    "CandyPartyResult", "CandyEvolutionResult",
)


def read_payload(path):
    data = path.read_bytes()
    header = struct.unpack_from("<16sHHIIIIIHHHHHH", data)
    if header[0][:7] != b"\x7fELF\x01\x01\x01" or header[2] != 40:
        raise ValueError("El módulo tiene que ser un ELF ARM de 32 bits")
    section_offset, section_size, count, names_index = header[6], *header[11:14]
    sections = [struct.unpack_from("<10I", data, section_offset + i * section_size) for i in range(count)]

    def contents(section):
        return data[section[4]:section[4] + section[5]]

    def string(table, offset):
        return table[offset:table.index(b"\0", offset)].decode("ascii")

    names = contents(sections[names_index])
    by_name = {string(names, section[0]): section for section in sections}
    text = by_name[".text"]
    symbols = by_name[".symtab"]
    names = contents(sections[symbols[6]])
    offsets = {}
    for name_offset, address, _, _, _, section in struct.iter_unpack("<IIIBBH", contents(symbols)):
        name = string(names, name_offset)
        if name in EXPORTS:
            if sections[section] != text or not address & 1:
                raise ValueError(f"{name} no está en la sección Thumb")
            offsets[name] = (address - text[3]) & ~1
    payload = contents(text)
    if set(offsets) != set(EXPORTS) or len(payload) % 4:
        raise ValueError("La tabla de funciones nativas no coincide")
    return payload, offsets


def main():
    parser = argparse.ArgumentParser(description="Compila e integra la tanda de Caramelos Raros.")
    parser.add_argument("--llvm-bin", type=Path, help="Carpeta bin de LLVM si las herramientas no están en PATH")
    parser.add_argument("--zig", type=Path, help="Ejecutable Zig como alternativa a LLVM en PATH")
    args = parser.parse_args()
    directory = Path(__file__).resolve().parent

    def llvm(tool):
        return str(args.llvm_bin / (tool + (".exe" if os.name == "nt" else ""))) if args.llvm_bin else tool

    with TemporaryDirectory() as temp:
        obj, elf = (Path(temp) / name for name in ("batch.o", "batch.elf"))
        compile_args = ["-Os", "-ffreestanding", "-fno-unwind-tables", "-fno-stack-protector",
                        "-Wall", "-Wextra", "-Werror", "-c", directory / "caramelos-raros.c", "-o", obj]
        layout = directory / "caramelos-raros.ld"
        if args.zig:
            compiler = [args.zig, "cc", "-target", "thumb-freestanding-eabi", "-mcpu=arm946e_s"]
            commands = [compiler + compile_args,
                        compiler + ["-nostdlib", f"-Wl,-T,{layout}", "-Wl,--entry=CandyPick", obj, "-o", elf]]
        else:
            commands = [[llvm("clang"), "--target=armv5te-none-eabi", "-mthumb", *compile_args],
                        [llvm("ld.lld"), "-T", layout, "--entry=CandyPick", obj, "-o", elf]]
        for command in commands:
            subprocess.run(list(map(str, command)), check=True)
        payload, offsets = read_payload(elf)

    code = b'const CANDY_BATCH_CODE="' + payload.hex().encode() + b'";'
    functions = ",".join(f"{name}:{offsets[name]}" for name in EXPORTS)
    table = ('const CANDY_BATCH_FUNCTIONS={' + functions + '};').encode()
    outputs = {}
    for name in ("Randomizador-Boundless.html", "actualizar.html"):
        path = directory.parent / name
        data, matches = re.subn(rb'const CANDY_BATCH_CODE="[0-9a-f]*";', code, path.read_bytes())
        data, entries = re.subn(rb'const CANDY_BATCH_FUNCTIONS=\{[^}]*\};', table, data)
        if matches != 1 or entries != 1:
            raise ValueError(f"Faltan los marcadores de código en {name}")
        outputs[path] = data
    for path, data in outputs.items():
        path.write_bytes(data)


if __name__ == "__main__":
    main()
