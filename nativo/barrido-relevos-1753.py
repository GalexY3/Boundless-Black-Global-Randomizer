"""Re-run the final, exhaustive 1,728-point replacement grid plus two controls.

Each seed is played both ways against eight policies, with normal and
reassigned teams. This is the fast synthetic model, not the ROM or Showdown.
Run in the repository root with a C compiler and Python 3.10+.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import csv
from itertools import product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

AXES = dict(KO=[24, 36], CHUNK=[24], SPEED=[8, 16, 24], KEEP=[2, 3],
            RESIST=[12, 24, 36], WEAK=[20, 32], FIRST=[0], DIE=[75],
            TRADE=[0, 25], BULK=[0, 12, 24], STRONG=[0, 12], MIN_HIT=[36, 45])
CONTROL = (32, 12, 16, 1, 45, 32, 0, 0, 0, 0, 0, 45)
PREVIOUS = (24, 24, 12, 2, 15, 20, 0, 75, 0, 0, 0, 45)
GRID = [CONTROL, PREVIOUS, *product(*AXES.values())]
METRICS = ['wins', 'draw', 'switch', 'setup', 'boostKo', 'entryKO', 'return', 'skip', 'mixed']
DRIVER = r"""
#define main six_main
#include "test-six.c"
#undef main
int main(int argc, char **argv){
    int start = atoi(argv[1]), n = atoi(argv[2]), id;
    init();
    while(scanf("%d",&id) == 1){
        for(int k=0;k<12;k++) if(scanf("%d",profile+k)!=1) abort();
        printf("%d",id);
        for(simRemix=0;simRemix<2;simRemix++){
            int s[16]={0}, mixedWins=0;
            for(int p=0;p<8;p++) for(int i=start;i<start+n;i++){
                int x=play(i,0,p,s), y=play(i,1,p,s);
                s[x]++; s[y]++;
                if(p==7) mixedWins+=!x+!y;
            }
            printf(",%d,%d,%d,%d,%d,%d,%d,%d,%d",
                   s[0],s[2],s[4],s[7],s[8],s[11],s[13],s[15],mixedWins);
        }
        puts("");
    }
    return 0;
}
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--seed', type=int, default=382530000)
    parser.add_argument('--pairs', type=int, default=540)
    parser.add_argument('--jobs', type=int, default=4)
    parser.add_argument('--ids', nargs='+', type=int)
    args = parser.parse_args()
    ids = list(range(len(GRID))) if args.ids is None else args.ids
    if not (1 <= args.jobs <= 128 and 1 <= args.pairs <= 1000000 and
            0 <= args.seed < 2**31 - args.pairs and len(set(ids)) == len(ids)
            and all(0 <= i < len(GRID) for i in ids)):
        parser.error('Invalid seed, count, ids or worker count')
    output = Path('local/eval53')
    output.mkdir(parents=True, exist_ok=True)
    file = output / f'grid-{args.seed}-{args.pairs}{"-subset" if args.ids else ""}.csv'
    print(f'{len(ids)} profiles, {len(ids)*args.pairs*32:,} synthetic battles', flush=True)
    with TemporaryDirectory(dir=output) as tmp:
        binary = Path(tmp) / 'screen'
        wrapper = Path(tmp) / 'screen.c'
        macros = ''.join(f'#define R_{k} profile[{i}]\n' for i, k in enumerate(AXES))
        wrapper.write_text('static int profile[12];\n' + macros + DRIVER, encoding='utf8')
        subprocess.run(['cc', '-O3', '-Inativo', wrapper, '-o', binary], check=True)

        def run(worker):
            lines = (f'{idx} ' + ' '.join(map(str, GRID[idx])) + '\n' for idx in ids[worker::args.jobs])
            raw = subprocess.check_output([binary, str(args.seed), str(args.pairs)],
                                          text=True, input=''.join(lines))
            return [list(map(int, row)) for row in csv.reader(raw.splitlines())]

        with ThreadPoolExecutor(args.jobs) as pool:
            rows = sorted(row for group in pool.map(run, range(min(len(ids), args.jobs))) for row in group)
    assert [r[0] for r in rows] == sorted(ids)
    assert all(len(r) == 19 and 0 <= r[1] <= args.pairs*16 and 0 <= r[10] <= args.pairs*16 for r in rows)
    with file.open('w', encoding='utf8', newline='') as stream:
        writer = csv.writer(stream, lineterminator='\n')
        writer.writerow(['id', *AXES, *[prefix+k for prefix in ('N_', 'R_') for k in METRICS]])
        for i, *data in rows:
            writer.writerow([i, *GRID[i], *data])
    print(file)
    for row in sorted(rows, key=lambda a: -(a[1]+a[10]))[:10]:
        print(row[0], GRID[row[0]], row[1], row[10], row[1]+row[10])


if __name__ == '__main__':
    main()
