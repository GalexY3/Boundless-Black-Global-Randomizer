"""Reproduce the experimental 1.7.59 Challenge engines with Zig 0.17.1."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import runpy
import struct
import subprocess
from tempfile import TemporaryDirectory

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('--write', action='store_true', help='rewrite the embedded Thumb code instead of checking it')
ap.add_argument('--wasm', action='store_true', help='also build the validated Showdown model in local/real6')
ap.add_argument('--wasm-audit', action='store_true', help='also build the non-release observation probe for the privacy test')
a=ap.parse_args()
zig=os.environ.get('ZIG','zig')
info=json.loads(Path('nativo/resultados-showdown-1.7.58.json').read_text())
expected=info['identidad']
flags=[*runpy.run_path('nativo/perfil-reto-1755.py')['FLAGS'],'-DRETO57=2','-DRETO59=2','-Inativo']
flags=["-DRETO52=6","-DRETO51_UTILITY=1"]+flags
space=expected['layoutArmBytes']

def run(*cmd):
    subprocess.run([zig,'cc',*cmd],check=True)

def sha(buf):
    return hashlib.sha256(buf).hexdigest()

for path,digest in expected['fuentesCongeladas'].items():
    if sha(Path(path).read_bytes())!=digest:
        raise SystemExit(f'Frozen source mismatch: {path}')

def strip_wasm(buf):
    if buf[:8]!=b'\0asm\1\0\0\0':raise ValueError('Invalid WASM header')
    out=bytearray(buf[:8]);i=8
    while i<len(buf):
        start=i;kind=buf[i];i+=1;length=0
        for shift in range(0,35,7):
            part=buf[i];i+=1;length|=(part&127)<<shift
            if not part&128:break
        else:raise ValueError('Invalid WASM section length')
        i+=length
        if i>len(buf):raise ValueError('Truncated WASM')
        if kind:out.extend(buf[start:i])
    return bytes(out)

with TemporaryDirectory() as tmp:
    elf_file=Path(tmp)/'challenge.elf'
    run('-target','thumb-freestanding-eabi','-mcpu=arm946e_s','-Oz','-g',
        '-fno-unwind-tables','-fno-stack-protector','-nostdlib','-Wl,-e,setupHook',
        '-T','nativo/challenge.ld',*flags,f'-DRETO59_SPACE={space}','nativo/challenge.c','-o',str(elf_file))
    elf=elf_file.read_bytes()
    off=struct.unpack_from('<I',elf,32)[0]
    secs=[struct.unpack_from('<10I',elf,off+i*40) for i in range(struct.unpack_from('<H',elf,48)[0])]
    alloc=[t for t in secs if t[2]&2]
    assert len(alloc)==1 and alloc[0][3]==0x02181ee0
    s=alloc[0];code=elf[s[4]:s[4]+s[5]]
    assert code.count(bytes.fromhex('efbecefa'))==1
    if len(code)>expected['capacidadArmBytes'] or sha(code)!='947983be81bbab1b379b035cb00de55577cb608ec26495b01a0a9a20543f1e87':
        raise SystemExit('Rebuilt Thumb code does not match the frozen release')
    sym={}
    for row in (x for x in secs if x[1]==2):
        offset=secs[row[6]][4]
        for i in range(row[4],row[4]+row[5],16):
            name,v,size,typ,_,_=struct.unpack_from('<IIIBBH',elf,i)
            if typ&15==2:sym[elf[offset+name:].split(b'\0',1)[0].decode()]=(v&~1)-s[3]
    sym.update(layout55=1,layout50=1,layout59=space,gentle=code.index(bytes.fromhex('efbecefa')))
    for name in ('Randomizador-Boundless.html','actualizar.html'):
        p=Path(name);text=p.read_text(encoding="utf8")
        if a.write:
            text=re.sub(r'^const CHALLENGE_CODE=.*;$','const CHALLENGE_CODE="'+code.hex()+'";',text,flags=re.M)
            text=re.sub(r'^const CHALLENGE_ENTRY=.*;$','const CHALLENGE_ENTRY='+json.dumps(sym)+';',text,flags=re.M)
            p.write_bytes(text.encode())
        assert re.search(r'^const CHALLENGE_CODE="([a-f0-9]+)";$',text,re.M)[1]==code.hex(),name
        assert json.loads(re.search(r'^const CHALLENGE_ENTRY=(.*);$',text,re.M)[1])==sym,name
    print(f"1.7.59: Thumb {len(code)} bytes, SHA-256 {sha(code)}; both HTML files match")
    for enabled,mode in [(a.wasm,'release'),(a.wasm_audit,'audit')]:
        if not enabled:continue
        target=Path(tmp)/(mode+'.wasm')
        f=flags if mode=='release' else ['-DRETO59=1' if x=='-DRETO59=2' else x for x in flags]
        run('-target','wasm32-freestanding','-O2','-fno-sanitize=all','-g','-nostdlib',
            '-Wl,--no-entry','-Wl,--export-dynamic','-Wl,--export-memory','-mbulk-memory',*f,
            'nativo/test-showdown.c','-o',str(target))
        buf=strip_wasm(target.read_bytes())
        if mode=='release' and sha(buf)!='12ee754b797d32d9f4fe6ce1d4319591a9cce91c56a48878161d89eea4ec0551':
            raise SystemExit('Rebuilt WASM code does not match the frozen benchmark')
        path=Path('local/real6')/('challenge-1759.wasm' if mode=='release' else 'audit1759-test.wasm')
        path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(buf)
        print(path,sha(buf))
