"""Reproducible, offline policy search. Run from the repository root.
python nativo/calibrar-reto.py tune
python nativo/calibrar-reto.py validate
python nativo/calibrar-reto.py wasm
Only the current revision and two pinned, trusted source files are compiled.
The simulator uses no ROM, saves, hidden player orders or network service.
"""
import argparse
import csv
import itertools
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import shutil
import subprocess

ROOT = Path('local/calibracion')
REFS = {'1.7.30': 'dedf35da034139158b6d3b3fc621cc4f77f31fbc',
        '1.7.46': 'c7f8dfd4972f17443dd970ca89219bfdaece47a5',
        '1.7.47': None}
WEIGHTS = ('ATTACK', 'FAST', 'HEALTH', 'MARGIN')
# Select on wins, penalising bad switches and skipped minimum KOs.
# All events are counts per match; no order is chosen by this evaluator.
def objective(r):
    return (100*r['wins'] + 50*r['draws'] - 100*r['entry_ko']
            - 25*r['entry_lost_half'] - 100*r['skipped_ko']
            - 10*r['return_2t'] - 2*r['switches'])


def prepare(key, wasm=False):
    d = ROOT / key
    d.mkdir(exist_ok=True, parents=True)
    ref = REFS.get(key)
    src = (subprocess.check_output(['git', 'show', ref+':nativo/challenge.c']).decode()
           if ref else Path('nativo/challenge.c').read_text('utf8'))
    if not ref:
        # This is the 1.7.47 parameter search, not the current release.
        src = ('#define RETO48 0\n#define RETO49 0\n#define RETO50 0\n'
               '#define RETO50_LAYOUT 0\n#define RETO53 0\n' + src)
    harness = 'test-showdown.c' if wasm else 'test-six.c'
    adapter = Path('nativo', harness).read_text('utf8')
    if wasm and key == '1.7.30':
        # Only the host API changes. The old policy lacks the pivot diagnostic.
        src = src.replace('#ifdef SIX_TEST', '#ifdef SHOWDOWN_TEST\n#include "showdown-engine.h"\n#elif defined(SIX_TEST)', 1)
        src = src.replace('static int stage(P mon,int offset){\n#ifdef SIX_TEST',
                          'static int stage(P mon,int offset){\n#ifdef SHOWDOWN_TEST\n    return M(mon)[32+offset-0xfc];\n#elif defined(SIX_TEST)')
        adapter = adapter.replace('memory.lane[0].pivot', '0')
    (d/'challenge.c').write_text(src, encoding='utf8')
    (d/harness).write_text(adapter, encoding='utf8')
    engine = 'showdown-engine.h' if wasm else 'six-engine.h'
    shutil.copyfile(Path('nativo', engine), d/engine)
    return d/harness


def simulate(key, settings, n, seed, cc):
    harness = prepare(key)
    binary = harness.with_name('six.exe')
    flags = [f'-DRETO_{k}={v}' for k, v in zip(WEIGHTS, settings)]
    subprocess.run([*cc, '-O3', *flags, harness, '-o', binary], check=True)
    result = subprocess.run([binary, str(n), str(seed)], text=True, capture_output=True, check=True)
    rows = list(csv.DictReader(result.stdout.splitlines()))
    assert [int(r['policy']) for r in rows] == list(range(8))
    assert all(sum(int(r[k]) for k in ('wins','losses','draws')) == 2*n for r in rows)
    (harness.parent/'result.csv').write_text(result.stdout, encoding='utf8')
    totals = {k:sum(int(r[k]) for r in rows) for k in rows[0] if k!='policy'}
    summary = dict(policy=key, seed=seed, n=n, **totals, objective=objective(totals))
    print(key, 'wins', totals['wins'], 'switches', totals['switches'],
          'entry_ko', totals['entry_ko'], 'objective', summary['objective'], flush=True)
    return summary, rows


def write_csv(name, rows):
    with (ROOT/name).open('w', newline='', encoding='utf8') as f:
        out = csv.DictWriter(f, fieldnames=rows[0], lineterminator='\n')
        out.writeheader()
        out.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stage', choices=['tune','validate','wasm'])
    parser.add_argument('--jobs', type=int, default=4)
    parser.add_argument('--zig', action='store_true', help='use zig cc instead of cc')
    args = parser.parse_args()
    if args.stage=='wasm':
        Path('local/real6').mkdir(parents=True, exist_ok=True)
        for key in REFS:
            subprocess.run(['zig', 'cc', '-target', 'wasm32-freestanding', '-O2',
                 '-fno-sanitize=all', '-g', '-nostdlib', '-Wl,--no-entry',
                 '-Wl,--export-dynamic', '-Wl,--export-memory', '-mbulk-memory',
                 prepare(key, True), '-o', f'local/real6/reto-{key}.wasm'], check=True)
        # Never replace the current laboratory binary with a historical build.
        return
    if args.stage=='tune':
        grid=itertools.product((45,60,75),(16,34,52),(50,60),(1,2))
        cases={'-'.join(map(str, v)):v for v in grid}
        n, seed = 25000, 8300000
    else:
        cases = {key:() for key in REFS}
        n, seed = 100000, 11300000
    cc = ['zig','cc'] if args.zig else ['cc']
    with ThreadPoolExecutor(args.jobs) as pool:
        results = list(pool.map(lambda key: simulate(key, cases[key], n, seed, cc), cases))
    summaries = [r for r,_ in results]
    if args.stage=='tune':
        summaries.sort(key=lambda r:-r['objective'])
        print('Selected:', summaries[0])
    else:
        write_csv('policies.csv', [dict(version=r['policy'], **p) for r,rows in results for p in rows])
    write_csv(args.stage+'.csv', summaries)


if __name__ == '__main__':
    main()
