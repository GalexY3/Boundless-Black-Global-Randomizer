#!/usr/bin/env python3
"""Genera un .s Thumb reensamblable a partir de un blob binario.

Uso: desensamblar.py blob.bin salida.s --direccion 0x2235000 [--entrada 0x100 ...]
     [--titulo "..."] [--parcheado off:destino ...]

- Recorre el flujo de control desde las entradas para separar código y datos.
- Las cargas relativas a PC se convierten en etiquetas de datos.
- Las BL externas se expresan como fn_XXXXXXXX (Thumb) o arm_XXXXXXXX (ARM),
  que compilar-todo.py define al enlazar en --direccion.
- Si una instrucción no se reensambla idéntica, se emite como .inst.n.
"""
import argparse, re, subprocess, tempfile, os
from pathlib import Path

def objdump_thumb(data, tmp):
    s = Path(tmp) / "raw.s"
    lines = [".syntax unified", ".thumb", ".text"]
    for i in range(0, len(data) - 1, 2):
        lines.append(".inst.n 0x%04x" % int.from_bytes(data[i:i+2], "little"))
    s.write_text("\n".join(lines) + "\n")
    o = Path(tmp) / "raw.o"
    subprocess.run(["clang", "--target=armv5te-none-eabi", "-c", s, "-o", o], check=True)
    out = subprocess.run(["llvm-objdump", "-d", "--no-show-raw-insn", o], capture_output=True, text=True, check=True).stdout
    insns = {}
    for line in out.splitlines():
        m = re.match(r"\s*([0-9a-f]+):\s*\t(\S+)(?:\t(.*))?$", line)
        if not m: continue
        off = int(m[1], 16); mn = m[2]; rest = (m[3] or "").strip()
        ops, _, com = rest.partition("@")
        insns[off] = [mn, ops.strip(), com.strip()]
    offs = sorted(insns)
    for a, b in zip(offs, offs[1:] + [len(data) & ~1]):
        insns[a].append(b - a)
    return insns

BRANCH = re.compile(r"^b(eq|ne|hs|cs|lo|cc|mi|pl|vs|vc|hi|ls|ge|lt|gt|le|al)?$")

def target_of(off, mn, ops, com):
    m = re.search(r"imm = #(-?0x[0-9a-f]+|-?\d+)", com)
    if not m: return None
    imm = int(m[1], 0)
    if mn == "blx": return ((off + 4) & ~3) + imm
    return off + 4 + imm

def analyse(data, insns, entries, patched=(), stop=()):
    code, pool, labels = set(), {}, {}
    work = list(entries)
    while work:
        off = work.pop()
        while 0 <= off < len(data) and off in insns and off not in code and not any(p <= off < p + n for p, n in stop):
            mn, ops, com, size = insns[off]
            if mn == "<unknown>": break
            code.add(off)
            m = re.match(r"(r\d+|sp|lr), \[pc, #(0x[0-9a-f]+|\d+)\]", ops)
            if mn.startswith("ldr") and m:
                t = ((off + 4) & ~3) + int(m[2], 0)
                pool[t] = 4 if mn == "ldr" else 2
            if mn in ("adr",) or (mn == "add" and re.match(r"r\d+, pc, #", ops)):
                imm = int(re.search(r"#(-?(?:0x[0-9a-f]+|\d+))", ops)[1], 0); t = ((off + 4) & ~3) + imm
                labels[t] = "D"
            if (BRANCH.match(mn) or mn in ("bl", "blx")) and off not in patched:
                t = target_of(off, mn, ops, com)
                if t is not None and 0 <= t < len(data):
                    labels.setdefault(t, "L"); work.append(t)
                if mn in ("b", "bal"): break
            if mn in ("bx",) or (mn == "pop" and "pc" in ops) or (mn == "mov" and ops.startswith("pc,")):
                break
            off += size
    return code, pool, labels

def analyse_stable(data, insns, entries, patched=()):
    stop = {}
    for _ in range(10):
        code, pool, labels = analyse(data, insns, entries, patched, tuple(stop.items()))
        if pool == stop: return code, pool, labels
        stop = dict(pool)
    return code, pool, labels

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("blob"); ap.add_argument("out")
    ap.add_argument("--direccion", type=lambda v: int(v, 0))
    ap.add_argument("--entrada", type=lambda v: int(v, 0), action="append", default=[])
    ap.add_argument("--cabecera", default="")
    ap.add_argument("--nombre", action="append", default=[], help="off:nombre (entrada con nombre)")
    ap.add_argument("--parcheado", action="append", default=[], help="off:destino (BL que reescribe el instalador)")
    a = ap.parse_args()
    data = Path(a.blob).read_bytes()
    patched = {int(k, 0): int(v, 0) for k, v in (p.split(":") for p in a.parcheado)}
    with tempfile.TemporaryDirectory() as tmp:
        insns = objdump_thumb(data, tmp)
        entries = set(a.entrada) | {0}
        def prev_terminates(off):
            for back in (2, 4):
                p = off - back
                if p in insns and insns[p][3] == back:
                    mn, ops = insns[p][0], insns[p][1]
                    return mn in ("bx", "b") or (mn == "pop" and "pc" in ops)
            return False
        # Entradas automáticas: push {..., lr} tras una zona no alcanzada.
        for _ in range(8):
            code, pool, labels = analyse_stable(data, insns, entries, patched)
            taken = set(code)
            for p, n in pool.items(): taken |= set(range(p, p + n))
            for c in list(code): taken |= set(range(c, c + insns[c][3]))
            new = set()
            off = 0
            while off < len(data) - 1:
                if off in taken: off += 2; continue
                start = off
                while off < len(data) - 1 and off not in taken and data[off:off+2] in (b"\0\0", b"\xc0\x46", b"\x00\xbf"): off += 2
                if off < len(data) - 1 and off not in taken and (off > start or (off - 2) in taken) and off in insns \
                        and insns[off][0] != "<unknown>" and (off > start or prev_terminates(off)):
                    new.add(off)
                while off < len(data) - 1 and off not in taken: off += 2
            # palabras del pool que apuntan dentro del blob (entradas Thumb)
            if a.direccion is not None:
                for p, n in pool.items():
                    if n == 4 and p + 4 <= len(data):
                        v = int.from_bytes(data[p:p+4], "little")
                        if v & 1 and 0 <= (v - 1) - a.direccion < len(data): new.add((v - 1) - a.direccion)
            new -= entries
            if not new: break
            entries |= new
        code, pool, labels = analyse_stable(data, insns, entries, patched)
        names = {int(k, 0): v for k, v in (n.split(":") for n in a.nombre)}
        entries |= set(names)
        code, pool, labels = analyse_stable(data, insns, entries, patched)
        for e in entries: labels[e] = "E"
        for off in code:
            mn = insns[off][0]
            if mn in ("bl", "blx") and off not in patched:
                t = target_of(off, mn, insns[off][1], insns[off][2])
                if t is not None and 0 <= t < len(data) and labels.get(t) == "L": labels[t] = "R"
        for p in pool: labels.setdefault(p, "D")

        def lab(t):
            if t in names: return names[t]
            k = labels.get(t, "L")
            return {"E": "entrada_%03x", "L": "L_%03x", "D": "dato_%03x", "R": "rutina_%03x"}[k] % t

        out = []; ext = set(); off = 0
        while off < len(data):
            if off in labels or off in names:
                if off in entries: out.append("")
                out.append(f"{lab(off)}:")
            if off in code:
                mn, ops, com, size = insns[off]
                raw = data[off:off+size]
                text = None; note = ""
                m = re.match(r"(r\d+|sp|lr), \[pc, #(0x[0-9a-f]+|\d+)\]", ops)
                if mn.startswith("ldr") and m:
                    t = ((off + 4) & ~3) + int(m[2], 0)
                    text = f"{mn} {m[1]}, {lab(t)}"
                elif mn == "adr" or (mn == "add" and re.match(r"r\d+, pc, #", ops)):
                    reg = ops.split(",")[0]; imm = int(re.search(r"#(-?(?:0x[0-9a-f]+|\d+))", ops)[1], 0)
                    text = f"adr {reg}, {lab(((off + 4) & ~3) + imm)}"
                elif BRANCH.match(mn) or mn in ("bl", "blx"):
                    t = target_of(off, mn, ops, com)
                    if t is None:
                        text = f"{mn} {ops}"
                    elif 0 <= t < len(data) and off not in patched:
                        text = f"{mn} {lab(t)}"
                    elif mn in ("bl", "blx"):
                        if off in patched:
                            dest = patched[off]
                            if dest and a.direccion is not None:
                                text = f"{mn} fn_{dest:08x}"
                                note = "el instalador la reubica (tabla *_CALLS)"
                            else:
                                note = "marcador: el instalador la dirige a una dirección que decide al instalar"
                        elif a.direccion is not None:
                            dest = (a.direccion + t) & 0xffffffff
                            text = f"{mn} {'fn' if mn=='bl' else 'arm'}_{dest:08x}"
                        else:
                            note = f"{mn} relativo {t - off - 4:+#x}; dirección de carga desconocida"
                else:
                    text = f"{mn} {ops}".strip()
                if text is None:
                    hws = [int.from_bytes(raw[i:i+2], "little") for i in range(0, size, 2)]
                    text = ".inst.n " + ", ".join("0x%04x" % h for h in hws)
                out.append(["    " + text, raw, note])
                off += size
            elif off in pool and pool[off] == 4 and off + 4 <= len(data):
                v = int.from_bytes(data[off:off+4], "little")
                note = ""
                if a.direccion is not None and 0 <= (v & ~1) - a.direccion < len(data):
                    note = f"= {lab((v & ~1) - a.direccion)}{'+1' if v & 1 else ''} si se carga en 0x{a.direccion:08x}"
                out.append([f"    .word 0x{v:08x}", data[off:off+4], note]); off += 4
            else:
                # datos no alcanzados hasta la próxima etiqueta/código
                end = off + 1
                while end < len(data) and end not in code and end not in labels and end not in pool: end += 1
                chunk = data[off:end]
                def text_run(i):
                    j = i
                    while j < len(chunk) and (0x20 <= chunk[j] < 0x7f or chunk[j] >= 0xa0): j += 1
                    return j if j - i >= 4 and j < len(chunk) and chunk[j] == 0 else None
                def esc(bs):
                    return "".join(c if 0x20 <= ord(c) < 0x7f and c not in '"\\' else ("\\" + c if c in '"\\' else "\\%03o" % ord(c)) for c in bs.decode("latin-1"))
                i = 0
                while i < len(chunk):
                    j = text_run(i)
                    if j is not None:
                        out.append([f'    .asciz "{esc(chunk[i:j])}"', chunk[i:j+1], ""]); i = j + 1; continue
                    k = i + 1
                    while k < len(chunk) and text_run(k) is None: k += 1
                    part = chunk[i:k]; base = off + i
                    if all(b == 0 for b in part) and len(part) >= 4:
                        out.append([f"    .space {len(part)}", part, ""])
                    else:
                        q = 0
                        while q < len(part):
                            if (base + q) % 2 == 0 and q + 2 <= len(part):
                                n = min(16, (len(part) - q) // 2 * 2)
                                hws = [int.from_bytes(part[q+r:q+r+2], "little") for r in range(0, n, 2)]
                                out.append(["    .short " + ", ".join("0x%04x" % h for h in hws), part[q:q+n], ""]); q += n
                            else:
                                out.append([f"    .byte 0x{part[q]:02x}", part[q:q+1], ""]); q += 1
                    i = k
                off = end
        emitted = {l[:-1] for l in out if isinstance(l, str) and l.endswith(":")}
        refs = set()
        for item in out:
            if not isinstance(item, str):
                refs |= set(re.findall(r"\b((?:entrada|rutina|L|dato)_[0-9a-f]{3}|" + "|".join(map(re.escape, names.values() or ["@@"])) + r")\b", item[0]))
        missing = sorted(refs - emitted)
        if missing:
            out.insert(0, "inicio:")
            for m in missing:
                t = next(o for o in range(len(data) + 64) if lab(o) == m)
                out.append(f"    .set {m}, inicio + 0x{t:x}          /* fuera del blob o dentro de otro elemento */")
        # Verificación instrucción por instrucción y sustitución por .inst.n si hace falta
        def assemble(lines):
            body = [".syntax unified", ".arch armv5te", ".thumb", ".text"]
            for l in lines:
                body.append(l if isinstance(l, str) else l[0])
            s = Path(tmp) / "v.s"; s.write_text("\n".join(body) + "\n")
            o = Path(tmp) / "v.o"; e = Path(tmp) / "v.elf"; b = Path(tmp) / "v.bin"
            r = subprocess.run(["clang", "--target=armv5te-none-eabi", "-c", s, "-o", o], capture_output=True, text=True)
            if r.returncode: return None, r.stderr
            syms = set(re.findall(r"\b((?:fn|arm)_[0-9a-f]{8})\b", s.read_text()))
            args = ["ld.lld", "-Ttext=0x%x" % (a.direccion or 0), "-e", "0", o, "-o", e]
            for sym in syms:
                v = int(sym[-8:], 16) | (1 if sym.startswith("fn") else 0)
                args.append(f"--defsym={sym}=0x{v:x}")
            r = subprocess.run(args, capture_output=True, text=True)
            if r.returncode: return None, r.stderr
            subprocess.run(["llvm-objcopy", "-O", "binary", "-j", ".text", e, b], check=True)
            return relocate(b.read_bytes()), ""
        def relocate(blob):
            blob = bytearray(blob)
            for off, dest in patched.items():
                if dest and a.direccion is not None and off + 4 <= len(blob):
                    delta = dest - (a.direccion + off) - 4
                    blob[off:off+2] = (0xf000 | ((delta >> 12) & 0x7ff)).to_bytes(2, "little")
                    blob[off+2:off+4] = (0xf800 | ((delta >> 1) & 0x7ff)).to_bytes(2, "little")
            return bytes(blob)
        data_ref = relocate(data)
        for attempt in range(40):
            got, err = assemble(out)
            if got is None:
                m = re.search(r"v\.s:(\d+):", err)
                if not m: raise SystemExit(err)
                idx = int(m[1]) - 5
                item = out[idx]
                raw = item[1]; hws = [int.from_bytes(raw[i:i+2], "little") for i in range(0, len(raw), 2)]
                item[2] = (item[2] + "; " if item[2] else "") + item[0].strip()
                item[0] = "    .inst.n " + ", ".join("0x%04x" % h for h in hws)
                continue
            if got == data_ref: break
            # localiza la primera discrepancia
            pos = next(i for i in range(min(len(got), len(data))) if got[i] != data_ref[i]) if got[:len(data)] != data_ref[:len(got)] else min(len(got), len(data))
            cur = 0
            for item in out:
                if isinstance(item, str): continue
                if cur <= pos < cur + len(item[1]):
                    raw = item[1]; hws = [int.from_bytes(raw[i:i+2], "little") for i in range(0, len(raw) - len(raw) % 2, 2)]
                    item[2] = (item[2] + "; " if item[2] else "") + item[0].strip()
                    item[0] = "    .inst.n " + ", ".join("0x%04x" % h for h in hws) if not len(raw) % 2 else item[0]
                    break
                cur += len(item[1])
            else:
                raise SystemExit("no se pudo localizar la discrepancia")
        else:
            raise SystemExit("no converge")
    text = [l.rstrip() for l in a.cabecera.splitlines()]
    text += [".syntax unified", ".arch armv5te", ".thumb", ".text", ""]
    for item in out:
        if isinstance(item, str):
            text.append(item)
        else:
            line = item[0]
            if item[2]: line = f"{line:<40} /* {item[2]} */"
            text.append(line)
    Path(a.out).write_text("\n".join(text) + "\n")
    print(f"{a.out}: {len(data)} bytes, {len(code)} instrucciones, {sum(1 for i in out if not isinstance(i,str) and '.inst.n' in i[0])} .inst.n")

if __name__ == "__main__":
    main()
