"""Direct, side-balanced Challenge 1.7.53 vs 1.7.50. No game files needed."""
import argparse
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from itertools import product
import json
from math import sqrt
from pathlib import Path
import statistics
import subprocess


def summarize(blocks, start, count):
    results = {'design': dict(seed=start, seeds=count, mirroredTeams=True,
                              swappedControllerSides=True, nativePolicyOnly=True),
               'totals': {}}
    for group in ('normal', 'remix', 'all'):
        by_seed = defaultdict(list)
        cap = rejected = 0
        for b in blocks:
            if b['scenario'] != group and group != 'all':
                continue
            sign = 1 if b['base'] == 'challenge.wasm' else -1
            for i, pair in enumerate(b['pairs'], b['start']):
                assert len(pair) == 2 and set(pair) <= {0, 1, -1}
                by_seed[i].extend(sign * value for value in pair)
            cap += b['cap']
            rejected += b['rejected']
        assert sorted(by_seed) == list(range(start, start + count))
        assert all(len(q) == (8 if group == 'all' else 4) for q in by_seed.values())
        # Cluster all mirrors, controller-side permutations and both team
        # generators for a given seed. Do not treat them as independent.
        shares = [100 * q.count(1) / len(q) for q in by_seed.values()]
        avg = statistics.mean(shares)
        width = 1.96 * statistics.stdev(shares) / sqrt(count)
        outcomes = [r for q in by_seed.values() for r in q]
        results['totals'][group] = dict(
            battles=len(outcomes), wins53=outcomes.count(1), wins50=outcomes.count(-1),
            draws=outcomes.count(0), cap=cap, rejectedBothSides=rejected,
            winPct53=round(avg, 4), ci95Pct53=[round(avg + sign * width, 3) for sign in (-1, 1)])
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--seed', type=int, default=439710000)
    parser.add_argument('--pairs', type=int, default=600)
    parser.add_argument('--chunk', type=int, default=150)
    parser.add_argument('--jobs', type=int, default=4)
    args = parser.parse_args()
    if not (2 <= args.pairs <= 100000 and 0 <= args.seed < 2**31 - args.pairs
            and 1 <= args.chunk <= 4000 and not args.pairs % args.chunk and args.jobs > 0):
        parser.error('Invalid seed, pair count, workers or chunk size')
    ours, ref = 'challenge.wasm', 'eval53-1.7.50.wasm'

    def run(job):
        offset, mode, (a, b) = job
        seed = args.seed + offset
        cmd = ['node', 'nativo/duelo-reto.cjs', str(seed), str(args.chunk), mode, a, b]
        block = json.loads(subprocess.check_output(cmd))
        assert block['start'] == seed and len(block['pairs']) == args.chunk
        assert (block['scenario'], block['base'], block['foe']) == (mode, a, b)
        assert block['hiddenMutation'] == 'passed'
        print(mode, seed, a, block['wins'], block['losses'], block['draws'], flush=True)
        return block

    jobs = product(range(0, args.pairs, args.chunk), ('normal', 'remix'), ((ours, ref), (ref, ours)))
    with ThreadPoolExecutor(args.jobs) as pool:
        blocks = list(pool.map(run, jobs))
    out = Path('local/eval53') / f'duelo-{args.seed}-{args.pairs}'
    out.mkdir(parents=True, exist_ok=True)
    (out / 'blocks.json').write_text(json.dumps(blocks), encoding='utf8')
    results = summarize(blocks, args.seed, args.pairs)
    (out / 'summary.json').write_text(json.dumps(results, indent=2)+'\n', encoding='utf8')
    print(out, results['totals']['all'])


if __name__ == '__main__':
    main()
