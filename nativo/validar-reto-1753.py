"""Reproduce the held-out Showdown comparison, without using a ROM.

Run `python nativo/evaluar-reto.py prepare-wasm --tag refs --variants
1.7.46 1.7.50 1.7.53` first. The default run is 43,200 battles.
The raw files and resumable manifest stay under local/. Only aggregated
results are intended for distribution. No battle is dropped on a draw.
"""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from math import sqrt
import os
from pathlib import Path
import statistics
import subprocess

RIVALS = ('reference', 'builder', 'counterread')
MODES = ('normal', 'remix')
VERSIONS = {
    '1.7.46': 'eval53-1.7.46.wasm',
    '1.7.50': 'eval53-1.7.50.wasm',
    '1.7.53': 'challenge.wasm',
}
ROOT = Path('motor') if Path('motor/challenge.wasm').is_file() else Path('local/real6')


def paired(rows, ours, ref, modes):
    """One cluster per seed, keeping mirrors AND scenarios together.

    The three rival strata have disjoint seeds and identical sample sizes.
    Report a normal 95% interval on the paired change in share of wins.
    """
    contrasts = []
    for rival in RIVALS:
        per_seed = defaultdict(int)
        for version, sign in ((ours, 1), (ref, -1)):
            for mode in modes:
                for block in rows[version, mode, rival]:
                    for i, pair in enumerate(block['pairs'], block['start']):
                        per_seed[i] += sign * pair.count(1)
        contrasts.append([100 * v / (2 * len(modes)) for v in per_seed.values()])
    mean = statistics.mean(statistics.mean(x) for x in contrasts)
    stderr = sqrt(sum(statistics.variance(x) / len(x) for x in contrasts)) / len(contrasts)
    return dict(delta_pp=round(mean, 3), ci95_pp=[round(mean + s * 1.96 * stderr, 3) for s in (-1, 1)])


def summarize(rows, sizes):
    out = dict(design=sizes, totals={}, paired={})
    scenarios = {'normal': ('normal',), 'remix': ('remix',), 'all': MODES}
    for version in VERSIONS:
        totals = out['totals'][version] = {}
        for label, modes in scenarios.items():
            detail = {}
            total = Counter()
            for rival in RIVALS:
                stats = Counter()
                for mode in modes:
                    for b in rows[version, mode, rival]:
                        stats.update({k: b[k] for k in ('wins', 'losses', 'draws', 'cap', 'switches', 'rejected')})
                        stats['battles'] += b['count'] * 2
                        stats['lostOnSwitch'] += sum(b.get(s, {}).get('lostOnSwitch', 0) for s in ('won', 'other'))
                        stats['p1Rejected'] += b['requests']['p1'].get('rejected', 0)
                        stats['p1Requests'] += sum(b['requests']['p1'].get(s, 0) for s in ('normal', 'forced'))
                        for name in ('chosen', 'failed', 'firstAction', 'lostWithoutActing', 'immediateKO', 'immediatelySwitched'):
                            stats[name] += b['replacements'].get(name, 0)
                detail[rival] = dict(stats)
                total.update(stats)
            totals[label] = {**total, 'by_rival': detail}
    for ref in ('1.7.46', '1.7.50'):
        out['paired'][ref] = {k: paired(rows, '1.7.53', ref, m) for k, m in scenarios.items()}
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--seed', type=int, default=417510000)
    parser.add_argument('--pairs', type=int, default=1200)
    parser.add_argument('--chunk', type=int, default=300)
    parser.add_argument('--jobs', type=int, default=4)
    args = parser.parse_args()
    if not (2 <= args.pairs <= 100000 and 0 <= args.seed < 2**31 - 300000 and
            args.jobs > 0 and args.chunk > 0 and args.pairs % args.chunk == 0):
        parser.error('Invalid seed, pair count, workers or chunk size')
    paths = [ROOT / f for f in VERSIONS.values()] + [
        Path('nativo') / f for f in ('test-showdown.cjs', 'showdown-adapter.cjs', 'showdown-rival.cjs')]
    design = dict(seed=args.seed, rival_stride=100000, pairs_per_rival=args.pairs,
                  scenarios=MODES, rivals=RIVALS, mirrored=True, nativePolicyOnly=True)
    job = dict(design=design, chunk=args.chunk,
               files={f.name: sha256(f.read_bytes()).hexdigest() for f in paths})
    manifest = json.dumps(job, indent=2)
    folder = Path('local/eval53') / ('gate-' + sha256(manifest.encode()).hexdigest()[:16])
    folder.mkdir(parents=True, exist_ok=True)
    (folder / 'manifest.json').write_text(manifest, encoding='utf8')
    rows = defaultdict(list)

    def simulate(task):
        version, mode, rival, seed = task
        target = folder / f'{version}-{mode}-{rival}-{seed}.json'
        if not target.is_file():
            cmd = ['node', 'nativo/test-showdown.cjs', str(seed), str(args.chunk), 'expert', VERSIONS[version]]
            env = dict(os.environ, RETO_NATIVE_POLICY_ONLY='1', RETO_RIVAL50=rival)
            raw = subprocess.check_output(cmd + (['remix'] if mode == 'remix' else []), env=env)
            parsed = json.loads(raw)
            target.with_suffix('.tmp').write_bytes(raw)
            target.with_suffix('.tmp').replace(target)
        else:
            parsed = json.loads(target.read_bytes())
        assert (parsed['wasm'], parsed['start'], parsed['count'], parsed['rival']) == (
            VERSIONS[version], seed, args.chunk, rival)
        assert bool(parsed.get('remix')) == (mode == 'remix')
        assert len(parsed['pairs']) == args.chunk
        assert all(len(p) == 2 and set(p) <= {-1, 0, 1} for p in parsed['pairs'])
        assert sum(p.count(1) for p in parsed['pairs']) == parsed['wins']
        assert sum(parsed[k] for k in ('wins', 'losses', 'draws')) == 2 * args.chunk
        print(target.name, parsed['wins'], flush=True)
        return (version, mode, rival), parsed

    tasks = [(v, mode, r, args.seed + 100000 * i + offset)
             for i, r in enumerate(RIVALS) for offset in range(0, args.pairs, args.chunk)
             for v in VERSIONS for mode in MODES]
    with ThreadPoolExecutor(args.jobs) as pool:
        for key, block in pool.map(simulate, tasks):
            rows[key].append(block)
    out = summarize(rows, design)
    (folder / 'summary.json').write_text(json.dumps(out, indent=2) + '\n', encoding='utf8')
    print(folder / 'summary.json')
    print(json.dumps(out['paired'], indent=2))


if __name__ == '__main__':
    main()
