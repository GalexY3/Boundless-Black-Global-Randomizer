"""Compila todas las fuentes de nativo/ y comprueba que coinciden con el código ARM
que llevan integrado los dos HTML.

No modifica ningún archivo. Para integrar una fuente nueva siguen sirviendo los
scripts compilar-*.py de cada parche.

Uso:
    python nativo/compilar-todo.py [--llvm-bin DIR] [--zig RUTA] [--estricto] [-v]

Requisitos:
  * LLVM (clang, ld.lld, llvm-objcopy) para las fuentes en ensamblador. Cualquier
    versión reciente sirve: el ensamblador no depende de la versión.
  * Zig 0.17.x (clang 22) para las fuentes en C. Con otras versiones de clang el
    compilador genera otro código y la comprobación no es posible; entonces esas
    fuentes se marcan como «no comprobadas». `pip install ziglang==0.17.1` lo instala.

Cómo se compara:
  * Byte a byte, salvo en las BL que el instalador reescribe siempre (tablas *_CALLS
    y listas equivalentes). En esas, fuente y blob se reubican primero a la misma
    dirección con la regla de bbDexBranch y luego se comparan, así que el resultado
    es lo que acaba en la ROM.
  * La dirección de enlace sale de la línea «direccion-enlace:» de cada .s.
"""
import argparse
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

NATIVO = Path(__file__).resolve().parent
HTML_FILES = ("Randomizador-Boundless.html", "actualizar.html")


# --- Lectura de los blobs integrados en los HTML ---------------------------------

def constant(name):
    """Constante "hex" con nombre: const NOMBRE="..." o , NOMBRE="..."."""
    pattern = re.compile(r'(?:const |, ?)' + name + r'\s*=\s*"([0-9a-f]+)"')
    def read(html):
        m = pattern.search(html)
        return bytes.fromhex(m[1]) if m else None
    read.label = name
    return read


def in_function(header, variable=None):
    """Primer bbDexHex("...") (o la concatenación asignada a `variable`) dentro de una función."""
    def read(html):
        start = html.find(header)
        if start < 0:
            return None
        if variable:
            at = html.find(f"const {variable}=bbDexHex(", start)
            if at < 0:
                return None
            return bytes.fromhex("".join(re.findall(r'"([0-9a-f]+)"', html[at:html.index(");", at)])))
        m = re.compile(r'bbDexHex\("([0-9a-f]{60,})"').search(html, start)
        return bytes.fromhex(m[1]) if m else None
    read.label = header.replace("async ", "").replace("function ", "") + "()" + (f".{variable}" if variable else "")
    return read


def named_calls(name):
    pattern = re.compile(r'(?:const |, ?)' + name + r'\s*=\s*(\[\[[\d,\s\[\]]*?\]\])')
    def read(html):
        m = pattern.search(html)
        return [tuple(pair) for pair in eval(m[1])] if m else None
    return read


def function_calls(header):
    pattern = re.compile(r'of (\[\[\d+, ?\d+\](?:, ?\[\d+, ?\d+\])*\])\)\s*bbDexBranch\((?:code|bytes)')
    def read(html):
        start = html.find(header)
        m = pattern.search(html, start) if start >= 0 else None
        return [tuple(pair) for pair in eval(m[1])] if m else None
    return read


def fixed_calls(pairs):
    return lambda html: list(pairs)


# --- Herramientas ------------------------------------------------------------------

class Tools:
    def __init__(self, llvm_bin, zig):
        self.llvm_bin = llvm_bin
        self.zig = zig

    def llvm(self, tool):
        if self.llvm_bin:
            return str(self.llvm_bin / (tool + (".exe" if os.name == "nt" else "")))
        return tool

    def run(self, *args):
        result = subprocess.run([str(a) for a in args], capture_output=True, text=True)
        if result.returncode:
            raise RuntimeError((result.stderr or result.stdout).strip().splitlines()[-1])
        return result.stdout

    def zig_version(self):
        if not self.zig:
            return None
        try:
            return self.run(self.zig, "cc", "--version").splitlines()[0]
        except (RuntimeError, OSError):
            return None


def relocate(blob, address, calls):
    """Reproduce bbDexBranch(code, offset, address+offset, target) de los HTML."""
    blob = bytearray(blob)
    for offset, target in calls:
        delta = target - (address + offset) - 4
        blob[offset:offset + 2] = (0xf000 | ((delta >> 12) & 0x7ff)).to_bytes(2, "little")
        blob[offset + 2:offset + 4] = (0xf800 | ((delta >> 1) & 0x7ff)).to_bytes(2, "little")
    return bytes(blob)


def link_address(source):
    m = re.search(r"direccion-enlace:\s*(0x[0-9a-fA-F]+)", source.read_text(encoding="utf-8"))
    return int(m[1], 16) if m else None


def absolute_symbols(text):
    """fn_XXXXXXXX (Thumb), arm_XXXXXXXX (ARM) y «bl Nombre /* 0x... */»."""
    symbols = {}
    for name in set(re.findall(r"\b((?:fn|arm)_[0-9a-f]{8})\b", text)):
        symbols[name] = int(name[-8:], 16) | (1 if name.startswith("fn_") else 0)
    for name, value in re.findall(r"\bblx?\s+(\w+)\s+/\*\s*(0x[0-9a-fA-F]+)\s*\*/", text):
        symbols[name] = int(value, 16)
    return symbols


def build_asm(tools, tmp, entry):
    source = NATIVO / entry["source"]
    obj, aligned, elf, binary = (Path(tmp) / f"{source.stem}.{ext}" for ext in ("o", "a.o", "elf", "bin"))
    tools.run(tools.llvm("clang"), "--target=armv5te-none-eabi", "-mthumb", "-c", source, "-o", obj)
    address = link_address(source)
    if address is None:
        tools.run(tools.llvm("llvm-objcopy"), "-O", "binary", "-j", ".text", obj, binary)
        return binary.read_bytes(), 0
    # Alinear la sección a 2 permite enlazar en direcciones como 0x021571ea.
    tools.run(tools.llvm("llvm-objcopy"), "--set-section-alignment", ".text=2", obj, aligned)
    args = [tools.llvm("ld.lld"), f"-Ttext=0x{address:x}", "-e", "0", aligned, "-o", elf]
    args += [f"--defsym={k}=0x{v:x}" for k, v in sorted(absolute_symbols(source.read_text(encoding="utf-8")).items())]
    tools.run(*args)
    tools.run(tools.llvm("llvm-objcopy"), "-O", "binary", "-j", ".text", elf, binary)
    return binary.read_bytes(), address


def build_c(tools, tmp, entry):
    if not tools.zig_version() or "clang version 22." not in tools.zig_version():
        raise LookupError("falta Zig 0.17.x (clang 22); usa --zig")
    objects = []
    for name in entry["source"].split("+"):
        source = NATIVO / name
        obj = Path(tmp) / (source.name + ".o")
        flags = [] if source.suffix == ".s" else ["-Os", "-ffreestanding", "-fno-unwind-tables",
                                                  "-fno-stack-protector", "-Wall", "-Wextra", "-Werror"]
        tools.run(tools.zig, "cc", "-target", "thumb-freestanding-eabi", "-mcpu=arm946e_s", *flags,
                  "-c", source, "-o", obj)
        objects.append(obj)
    elf, binary = Path(tmp) / "c.elf", Path(tmp) / "c.bin"
    tools.run(tools.llvm("ld.lld"), *entry["link"], *objects, "-o", elf)
    tools.run(tools.llvm("llvm-objcopy"), "-O", "binary", *entry.get("sections", ["--only-section=.text"]), elf, binary)
    return binary.read_bytes(), 0


# --- Inventario --------------------------------------------------------------------

def asm(source, blob, calls=None, at=0, note=None):
    return {"kind": "asm", "source": source, "blob": blob, "calls": calls, "at": at, "note": note}


def c(source, blob, link, sections=None, note=None):
    entry = {"kind": "c", "source": source, "blob": blob, "link": link, "note": note, "calls": None, "at": 0}
    if sections is not None:
        entry["sections"] = sections
    return entry


L = lambda name: str(NATIVO / name)

SOURCES = [
    # Fuentes escritas a mano.
    asm("capturas-estaticas.s", constant("STATIC_CAPTURE_CODE")),
    asm("grutas-captura.s", constant("GROTTO_CAPTURE_CODE")),
    asm("grutas-sprites.s", constant("GROTTO_FOLLOWER_CODE")),
    asm("habilidades-formas.s", constant("FORM_ABILITY_CODE")),
    asm("huevos-medalla.s", in_function("function installFastBadgeEggs", "patched")),
    asm("megas-pokedex.s", constant("MEGA_DEX_CODE")),
    asm("movimientos-por-ejemplar.s", constant("INDIVIDUAL_MOVES_CODE")),
    asm("objetos-dinamicos.s", constant("DYNAMIC_FIELD_CODE")),
    asm("panel-ataques.s", constant("MOVE_PANEL_FRAME_CODE"), at=0x1f8),
    asm("panel-ataques.s", constant("MOVE_PANEL_STATS_CODE"), at=0x350),
    asm("pokedex-equipo.s", constant("PARTY_DEX_CODE")),
    asm("pokevial-atajo.s", constant("VIAL_REGISTER_CODE")),
    asm("pokevial-centro.s", constant("VIAL_FIRST_CENTER_CODE")),
    asm("schooling-y-aura-wheel.s", constant("BATTLE_RULES_CODE")),
    # Desensamblados de los blobs que no tenían fuente (nativo/herramientas/desensamblar.py).
    asm("balls-tienda.s", constant("CITY_BALL_CODE")),
    asm("clausula-capturas.s", constant("CLAUSE_CODE")),
    asm("encuentros-finales.s", constant("FINAL_CODE"), named_calls("FINAL_CALLS")),
    asm("entrenadores.s", constant("TRAINER_CODE"), named_calls("TRAINER_CALLS")),
    asm("escena-bel.s", constant("BEL_SCENE_CODE")),
    asm("info-movimientos.s", in_function("function makeMoveInfo157"), function_calls("function makeMoveInfo157")),
    asm("objetos-equipados.s", constant("EQUIP_CODE"), named_calls("EQUIP_CALLS")),
    asm("pokedex-info.s", in_function("function makeDex154"), function_calls("function makeDex154")),
    asm("pokedex-mensaje.s", constant("BB_DEX_MESSAGE_CODE")),
    asm("pokedex-modo.s", constant("BB_DEX_MODE_CODE")),
    asm("pokevial.s", constant("VIAL_CODE"), named_calls("VIAL_CALLS")),
    asm("pokevial-bolsillo.s", constant("POCKET154_HEX"), named_calls("POCKET154_CALLS")),
    asm("precios-mostrador.s", constant("CITY_PRICE_CODE")),
    # installWildShinyRerolls: for(const offset of [0x16,0x52])bbDexBranch(code,offset,address+offset,0x2201d3c)
    asm("reintento-shiny.s", constant("WILD_SHINY_RETRY_CODE"), fixed_calls([(0x16, 0x2201d3c), (0x52, 0x2201d3c)])),
    asm("rescate-captura.s", constant("WIPE_CAPTURE_CODE")),
    asm("rescate-lectura.s", constant("WIPE_GET"), named_calls("WIPE_GET_CALLS")),
    asm("rescate-premio.s", constant("WIPE_AWARD"), named_calls("WIPE_AWARD_CALLS")),
    asm("rescate-y-tienda.s", constant("RECOVERY_CODE"), named_calls("RECOVERY_CALLS")),
    asm("salvajes-progresivos.s", constant("FIELD_PROGRESS_CODE")),
    asm("tipos-combate.s", in_function("async function makeTypes157"), function_calls("async function makeTypes157")),
    asm("veto-fulminantes.s", constant("BAN155_NATIVE")),
    # Fuentes en C (dependen de la versión del compilador).
    c("caramelos-raros.c", constant("CANDY_BATCH_CODE"),
      ["-T", L("caramelos-raros.ld"), "--entry=CandyPick"]),
    c("mega-entrenadores.s+mega-entrenadores.c", constant("TRAINER_MEGA_CODE"),
      ["-T", L("mega-entrenadores.ld"), "-e", "0"], sections=[]),
    c("mt-repetidas.c", constant("TM_DUPLICATE_CODE"),
      ["--entry=RerollMachineReward", "--image-base=0", "-Ttext=0"]),
    c("radar-indicadores.c", constant("CAPTURE_HUD_CODE"),
      ["--image-base=0", "-Ttext=0", "-e", "0"]),
    c("radar-captura.c", constant("CAPTURE_RADAR_CODE"),
      ["-T", L("radar-captura.ld"), "--entry=captureRadarInit"], sections=[],
      note="La fuente no reproduce el blob publicado con clang 18 ni con Zig 0.13–0.17 "
           "(1760–1788 bytes frente a 1816). Puede que el blob se compilara con otra "
           "versión o que la fuente haya cambiado después."),
]


# --- Comparación -------------------------------------------------------------------

def compare(built, blob, address, calls):
    if calls:
        # La fuente debe nombrar el mismo destino que la tabla del instalador.
        wrong = [f"+0x{o:x}→0x{t:08x}" for o, t in calls if relocate(built, address, [(o, t)]) != built]
        if wrong:
            return "la fuente no llama a los destinos de la tabla del instalador en " + ", ".join(wrong)
        blob = relocate(blob, address, calls)
        built = relocate(built, address, calls)
    if built == blob:
        return None
    first = next((i for i, (x, y) in enumerate(zip(built, blob)) if x != y), min(len(built), len(blob)))
    differing = sum(x != y for x, y in zip(built, blob)) + abs(len(built) - len(blob))
    return f"{differing} bytes distintos, el primero en +0x{first:x} ({len(built)} frente a {len(blob)} bytes)"


def main():
    parser = argparse.ArgumentParser(description="Comprueba que cada fuente de nativo/ reproduce su blob de los HTML.")
    parser.add_argument("--llvm-bin", type=Path, help="Carpeta bin de LLVM si no está en PATH")
    parser.add_argument("--zig", type=Path, help="Ejecutable de Zig 0.17.x para las fuentes en C")
    parser.add_argument("--estricto", action="store_true", help="También falla por diferencias ya conocidas")
    parser.add_argument("-v", "--verbose", action="store_true")
    args = parser.parse_args()
    zig = args.zig or (Path(shutil.which("zig")) if shutil.which("zig") else None)
    tools = Tools(args.llvm_bin, zig)
    html = {name: (NATIVO.parent / name).read_text(encoding="utf-8") for name in HTML_FILES}

    totals = {"ok": 0, "diff": 0, "known": 0, "skip": 0}
    with TemporaryDirectory() as tmp:
        for entry in SOURCES:
            label = f"{entry['source']} → {entry['blob'].label}"
            try:
                built, address = (build_asm if entry["kind"] == "asm" else build_c)(tools, tmp, entry)
            except LookupError as reason:
                print(f"NO COMPROBADO  {label}: {reason}")
                totals["skip"] += 1
                continue
            except RuntimeError as error:
                print(f"ERROR          {label}: {error}")
                totals["diff"] += 1
                continue
            built = built[entry["at"]:]
            problems, present = [], []
            for name, text in html.items():
                blob = entry["blob"](text)
                if blob is None:
                    continue
                present.append(name)
                calls = entry["calls"](text) if entry["calls"] else None
                if entry["calls"] and calls is None:
                    problems.append(f"{name}: no se encuentra la tabla de llamadas")
                    continue
                problem = compare(built[:len(blob)] if entry["at"] else built, blob, address, calls)
                if problem:
                    problems.append(f"{name}: {problem}")
            if not present:
                print(f"ERROR          {label}: el blob no está en ningún HTML")
                totals["diff"] += 1
            elif problems and entry.get("note") and not args.estricto:
                print(f"DIFERENTE*     {label}: {'; '.join(problems)}\n               {entry['note']}")
                totals["known"] += 1
            elif problems:
                print(f"DIFERENTE      {label}: {'; '.join(problems)}")
                totals["diff"] += 1
            else:
                extra = "" if len(present) == len(HTML_FILES) else f" (solo en {', '.join(present)})"
                if args.verbose or extra:
                    print(f"OK             {label}{extra}")
                totals["ok"] += 1
    print(f"\n{totals['ok']} idénticas, {totals['diff']} distintas, "
          f"{totals['known']} distintas ya conocidas (*), {totals['skip']} sin comprobar.")
    sys.exit(1 if totals["diff"] else 0)


if __name__ == "__main__":
    main()
