"""Paired reproducible A/B for Reto, from repository root.
zig: see nativo/compilar-challenge.py; WebAssembly Node deps: see simulador/README.md.
Results live under local/evalXX/. Each seed plays using both team assignments.
"""
import argparse
import concurrent.futures as cf
import csv
import itertools
import json
from pathlib import Path
import runpy
import re
import shutil
import subprocess

SERIES=globals().get('SERIES',53)
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('stage', choices=['six','prepare-wasm','showdown'])
ap.add_argument('--tag', required=True)
ap.add_argument('--variants', nargs='+', required=True)
ap.add_argument('--start', type=int, default=2710000)
ap.add_argument('--pairs', type=int, default=100)
ap.add_argument('--jobs', type=int, default=4)
ap.add_argument('--binary-dir', type=Path, help='WASM output folder (prepare-wasm only)')
a=ap.parse_args()
if a.binary_dir is not None and a.stage!='prepare-wasm':ap.error('--binary-dir requires prepare-wasm')
wasm_dir=a.binary_dir or Path('local/real6')
refs=runpy.run_path('nativo/calibrar-reto.py')['REFS']
refs.update({f'1.7.{n}':None for n in (48,49,50,53) if n<=SERIES})
if not re.fullmatch(r'[A-Za-z0-9_-]+',a.tag):ap.error('Use a plain output tag.')
if SERIES==53:
    refs.update({'1.7.53':'5ac8b3486cf3a63eb5963b40378894db5e65ff39','1.7.55':None})
release55=runpy.run_path('nativo/perfil-reto-1755.py')['FLAGS']
base=Path(f'local/eval{SERIES}')
out=base/a.tag
out.mkdir(parents=True, exist_ok=True)
if min(a.pairs,a.jobs)<=0 or not 0<=a.start<2**31-a.pairs:ap.error('Invalid pairs, jobs or seed range.')
limit={48:64,49:512,50:64}.get(SERIES,0)
if not all(v in refs or (v.isascii() and v.isdigit() and 0<int(v)<limit) for v in a.variants):
    ap.error('Use a version or a valid mask for this series.')
if len(set(a.variants))!=len(a.variants):ap.error('Duplicate variants.')

def flags(v):
    if v=='1.7.55':return list(release55)
    if refs.get(v) or v=='1.7.53':return []
    # Earlier betas share one code base. Explicitly turn off every later
    # rule so a new default cannot silently contaminate the control.
    release=int(v.split('.')[-1]) if v in refs else SERIES
    masks={48:48,49:97,50:53}
    if v not in refs:masks[SERIES]=int(v)
    selected={k:(mask if k<=release else 0) for k,mask in masks.items()}
    return [f'-DRETO{k}={value}' for k,value in selected.items()]+[
        '-DRETO53=0', '-DRETO50_LAYOUT='+str(int(release>=50)), '-DRETO51_PACK=0']

def prepare(v,wasm):
    p=base/('wasm-build' if wasm else 'six-build')/v
    p.mkdir(parents=True,exist_ok=True)
    ref=refs.get(v)
    src=(subprocess.check_output(['git','show',ref+':nativo/challenge.c']).decode()
         if ref else Path('nativo/challenge.c').read_text())
    test='test-showdown.c' if wasm else 'test-six.c'
    bridge=Path('nativo',test).read_text()
    if wasm and v=='1.7.30':
        src=src.replace('#ifdef SIX_TEST','#ifdef SHOWDOWN_TEST\n#include "showdown-engine.h"\n#elif defined(SIX_TEST)',1)
        src=src.replace('static int stage(P mon,int offset){\n#ifdef SIX_TEST',
                        'static int stage(P mon,int offset){\n#ifdef SHOWDOWN_TEST\n    return M(mon)[32+offset-0xfc];\n#elif defined(SIX_TEST)')
        bridge=bridge.replace('memory.lane[0].pivot','0')
    (p/'challenge.c').write_text(src)
    if not ref:
        for h in ('reto-1755.h','damage-1755.h'):shutil.copyfile(Path('nativo',h),p/h)
    (p/test).write_text(bridge)
    header='showdown-engine.h' if wasm else 'six-engine.h'
    shutil.copyfile(Path('nativo',header),p/header)
    return p/test,flags(v)

def wasm_path(v):
    return wasm_dir/('challenge.wasm' if v=='1.7.55' else f'eval{SERIES}-{v}.wasm')

def portable_wasm(target):
    # Compile with the benchmark flags, then drop custom sections including
    # local DWARF paths. The actual code, data and exports stay byte-identical.
    buf=target.read_bytes()
    if buf[:8]!=b'\x00asm\x01\x00\x00\x00':raise ValueError('Bad WASM header')
    out=bytearray(buf[:8])
    i=8
    while i<len(buf):
        start=i
        kind=buf[i]
        i+=1
        length=0
        for shift in range(0,35,7):
            byte=buf[i]
            i+=1
            length|=(byte&127)<<shift
            if byte<128:break
        else:raise ValueError('Bad WASM section length')
        i+=length
        if i>len(buf):raise ValueError('Truncated WASM')
        if kind:out.extend(buf[start:i])
    target.write_bytes(out)


def build(v,wasm):
    test,flags=prepare(v,wasm)
    if wasm:
        wasm_dir.mkdir(parents=True,exist_ok=True)
        target=wasm_path(v)
        cmd=['zig','cc','-target','wasm32-freestanding','-O2','-fno-sanitize=all','-g',
             '-nostdlib','-Wl,--no-entry','-Wl,--export-dynamic','-Wl,--export-memory','-mbulk-memory']
    else:
        cmd=['cc','-O3']
        target=test.with_name('run-six')
    includes=['-I'+str(Path('nativo').resolve())]
    subprocess.run([*cmd,*flags,*includes,test,'-o',target],check=True)
    if wasm:portable_wasm(target)
    return v,target

def six(job):
    (v,binary),is_remix=job
    scenario='remix' if is_remix else 'normal'
    r=subprocess.run([binary,str(a.pairs),str(a.start),str(int(is_remix))],check=True,capture_output=True,text=True)
    (out/f'{scenario}-{v}.csv').write_text(r.stdout)
    rows=list(csv.DictReader(r.stdout.splitlines()))
    assert len(rows)==8 and all(sum(int(x[k]) for k in ('wins','losses','draws'))==2*a.pairs for x in rows)
    total={k:sum(int(r[k]) for r in rows) for k in rows[0] if k!='policy'}
    print(v,scenario,total['wins'],total['switches'],total['entry_ko'],total['skipped_ko'],flush=True)
    return dict(variant=v,scenario=scenario,seed=a.start,pairs=a.pairs,**total)

def showdown(job):
    (v,wasm),is_remix=job
    scenario='remix' if is_remix else 'normal'
    cmd=['node','nativo/test-showdown.cjs',str(a.start),str(a.pairs),'expert',wasm.name]
    r=subprocess.run(cmd+(['remix'] if is_remix else []),check=True,capture_output=True,text=True)
    summary=json.loads(r.stdout)
    assert len(summary['pairs'])==a.pairs and sum(summary[k] for k in ('wins','losses','draws'))==2*a.pairs
    (out/f'{scenario}-{v}.json').write_text(r.stdout)
    print(v,scenario,summary['wins'],summary['switches'],summary['rejected'],flush=True)
    return dict(variant=v,scenario=scenario,seed=a.start,pairs=a.pairs,**{k:summary[k] for k in ('wins','losses','draws','switches','rejected')})

with cf.ThreadPoolExecutor(a.jobs) as pool:
    if a.stage=='showdown':
        versions=[(v,wasm_path(v)) for v in a.variants]
        if not all(p.is_file() for _,p in versions):raise RuntimeError('Run prepare-wasm first')
    else: versions=list(pool.map(lambda v:build(v,a.stage=='prepare-wasm'),a.variants))
    if a.stage!='prepare-wasm':
        results=list(pool.map(six if a.stage=='six' else showdown,itertools.product(versions,(False,True))))
        with (out/'summary.csv').open('w',newline='') as f:
            writer=csv.DictWriter(f, fieldnames=results[0],lineterminator='\n'); writer.writeheader(); writer.writerows(results)
