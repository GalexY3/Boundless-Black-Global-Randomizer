"""Paired test of damage-by-attack Reto profiles. No game files."""
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from hashlib import sha256
from pathlib import Path
from statistics import mean, variance
from math import sqrt
import argparse, csv, json, os, re, subprocess

ROOT=Path('motor') if Path('motor/challenge.wasm').is_file() else Path('local/real6')
BANK=Path('local/bank55')
RIVALS=('reference','builder','counterread')
MODES=('normal','remix')
ARM=['zig','cc','-target','thumb-freestanding-eabi','-mcpu=arm946e_s','-Oz','-g',
     '-fno-unwind-tables','-fno-stack-protector','-nostdlib','-Wl,-e,setupHook','-T','nativo/challenge.ld']
WASM=['zig','cc','-target','wasm32-freestanding','-O2','-fno-sanitize=all','-g','-nostdlib',
      '-Wl,--no-entry','-Wl,--export-dynamic','-Wl,--export-memory','-mbulk-memory']
SOURCES=[Path('nativo')/s for s in ('showdown-engine.h','test-showdown.cjs','showdown-adapter.cjs','showdown-rival.cjs')]
METHODS=('chosen','failed','hazardKO','firstAction','lostWithoutActing','acted','immediateKO','noHPLossEntry','immediatelySwitched')
def digest(p):return sha256(p.read_bytes()).hexdigest()

def compile_one(x,profiles):
    cons=profiles[x]
    flags=[]
    for variable,no in cons.items():
        assert re.fullmatch(r'D55_[A-Z][A-Z_]*',variable) and type(no) is int
        flags.append(f'-D{variable}={no}')
    dest=ROOT/(x+'.wasm');elf=Path('local/arm')/(x+'.elf')
    for base,s,p in [(WASM,'test-showdown.c',dest),(ARM,'challenge.c',elf)]:
        subprocess.run(base+flags+['nativo/'+s,'-o',p],check=True)
    stats=subprocess.check_output(['readelf','-WS',elf],text=True)
    line=next(l for l in stats.splitlines()if ' .text ' in l)
    size=int(line.split()[6],16)
    print(x,size,f'({20144-size:+} B libres)',','.join(flags),digest(dest)[:9],flush=True)

def summary(rows,versions,ref,rivals,modes):
    out={}
    for v in versions:
        group={}
        for label,selected in [*[(m,(m,))for m in modes],('all',modes)]:
            stats=Counter()
            for r in rivals:
                for m in selected:
                    blocks=rows[v,m,r]
                    for x in blocks:
                        stats.update({k:x[k] for k in ('wins','losses','draws','switches','rejected','cap')})
                        for section in ('replacements','defensive'):
                            for name in METHODS:
                                stats[section+'.'+name]+=x[section].get(name,0)
                        stats['p1Rejected']+=x['requests']['p1'].get('rejected',0)
                        for name in ('projectedKO','projectedKOSkipped','return','setupOnSwitch'):
                            stats[name]+=sum(x.get(k,{}).get(name,0)for k in ('won','other'))
            n=sum(stats[k]for k in ('wins','losses','draws'))
            group[label]=dict(stats,total=n,pct=round(100*stats['wins']/n,5))
            if ref is None or v==ref:continue
            groups=[]
            for r in rivals:
                byseed=defaultdict(int)
                for m in selected:
                    for side,sign in ((v,1),(ref,-1)):
                        for block in rows[side,m,r]:
                            for i,pair in enumerate(block['pairs'],block['start']):
                                byseed[i]+=sign*pair.count(1)
                groups.append([100*x/(2*len(selected))for x in byseed.values()])
            val=mean(mean(g)for g in groups)
            width=1.96*sqrt(sum(variance(g)/len(g)for g in groups))/len(groups)
            group[label].update(delta=round(val,5),ci95=[round(val-width,5),round(val+width,5)])
        out[v]=group
    return out

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stage', choices=['build','run'])
    parser.add_argument('variants',nargs='+')
    parser.add_argument('--bank',default='explore')
    parser.add_argument('--start',type=int,default=610330000)
    parser.add_argument('--pairs',type=int,default=90)
    parser.add_argument('--chunk',type=int,default=90)
    parser.add_argument('--jobs',type=int,default=4)
    parser.add_argument('--rivals',nargs='+',choices=RIVALS,default=RIVALS)
    parser.add_argument('--modes',nargs='+',choices=MODES,default=MODES)
    parser.add_argument('--ref',default='base53')
    parser.add_argument('--profiles',type=Path,default=Path('nativo/perfiles-reto-1755.json'))
    a=parser.parse_args()
    assert len(set(a.variants))==len(a.variants) and all(re.fullmatch(r'[A-Za-z0-9_-]+',v)for v in [*a.variants,a.bank])
    assert 0<=a.start<2**31-300000 and 2<=a.pairs<100000 and a.chunk>0 and not a.pairs%a.chunk and a.jobs>0
    if a.stage=='build':
        ROOT.mkdir(parents=True,exist_ok=True)
        Path('local/arm').mkdir(parents=True,exist_ok=True)
        profiles=json.loads(a.profiles.read_bytes())
        with ThreadPoolExecutor(a.jobs) as pool:list(pool.map(lambda x:compile_one(x,profiles),a.variants))
        return
    out=BANK/a.bank
    out.mkdir(parents=True,exist_ok=True)
    bridge_hash=sha256(''.join(digest(z)for z in SOURCES).encode()).hexdigest()
    wasm_hash={v:digest(ROOT/(v+'.wasm'))for v in a.variants}
    rows=defaultdict(list)
    def block(z):
        v,m,r,seed=z
        stamp=f'v1-{wasm_hash[v][:14]}-{bridge_hash[:11]}'
        f=out/f'{v}-{m}-{r}-{seed}-{a.chunk}-{stamp}.json'
        if not f.exists():
            env=dict(os.environ,RETO_NATIVE_POLICY_ONLY='1', RETO_RIVAL50=r)
            raw=subprocess.check_output(['node','nativo/test-showdown.cjs',str(seed),str(a.chunk),'expert',v+'.wasm']+(['remix']if m=='remix'else []),env=env)
            temp=f.with_suffix(f'.{os.getpid()}.tmp')
            temp.write_bytes(raw);temp.replace(f)
        result=json.loads(f.read_bytes())
        assert (result['start'],result['count'],result['wasm'],result['rival'],bool(result.get('remix')))==(seed,a.chunk,v+'.wasm',r,m=='remix')
        assert len(result['pairs'])==a.chunk and all(len(q)==2 and set(q)<={-1,0,1} for q in result['pairs'])
        assert sum(q.count(1)for q in result['pairs'])==result['wins']
        assert sum(q.count(-1)for q in result['pairs'])==result['losses']
        print('DONE',a.bank,v,m,r,seed,result['wins'],result['losses'],result['draws'],flush=True)
        return (v,m,r),result
    jobs=[(v,m,r,a.start+RIVALS.index(r)*100000+k)
          for r in a.rivals for k in range(0,a.pairs,a.chunk) for v in a.variants for m in a.modes]
    with ThreadPoolExecutor(a.jobs) as pool:
        for fut in as_completed([pool.submit(block,z)for z in jobs]):
            key,x=fut.result();rows[key].append(x)
    data=summary(rows,a.variants,a.ref if a.ref in a.variants else None,a.rivals,a.modes)
    tag=sha256(json.dumps([a.start,a.pairs,a.chunk,a.rivals,a.modes,a.variants,wasm_hash,bridge_hash]).encode()).hexdigest()[:16]
    target=out/f'summary-{tag}.json'
    meta=dict(seed=a.start,pairs=a.pairs,mirrored=True,rivals=a.rivals,modes=a.modes,nativeOnly=True,wasm_sha256=wasm_hash,bridge_sha256=bridge_hash)
    target.write_text(json.dumps(dict(design=meta,data=data),indent=2)+'\n')
    print(target,{v:{s:[x['wins'],x['total'],x.get('delta'),x.get('ci95')]for s,x in y.items()}for v,y in data.items()})
if __name__=='__main__':main()

