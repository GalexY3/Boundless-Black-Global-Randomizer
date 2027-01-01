"""A reproducible, cheap Cartesian pre-screen. No ROM/save; not Showdown."""
from pathlib import Path
from itertools import product
from concurrent.futures import ThreadPoolExecutor
import argparse, csv, subprocess, json

P=Path('local/bank55')
DEFAULT=[0,0,0,0,0,0,14,0]
AXES=['forced','defensive','damage','fallback','risk','blind','margin','shelter']
SRC=r"""
int damage55Params[8];
#define D55_GRID
#define main classic_main
#include "test-six.c"
#undef main
int main(int argc,char **argv){
  int start=atoi(argv[1]),n=atoi(argv[2]),id;
  int flags[]={0,1,2,3,4,5,6,7};
  init();
  while(scanf("%d",&id)==1){
    for(int k=0;k<8;k++)if(scanf("%d",&damage55Params[k])!=1)abort();
    printf("%d",id);
    for(simRemix=0;simRemix<2;simRemix++){
      int s[16]={0},m=0;
      for(int p=0;p<8;p++)for(int i=start;i<start+n;i++){
        int x=play(i,0,flags[p],s),y=play(i,1,flags[p],s);s[x]++;s[y]++;
        if(p==7)m+=!x+!y;
      }
      printf(",%d,%d,%d,%d,%d,%d,%d,%d",s[0],s[2],s[4],s[8],s[11],s[13],s[15],m);
    }
    puts("");fflush(stdout);
  }
  return 0;
}
"""
def read(tag):
    return [{k:int(v)for k,v in row.items()}for row in csv.DictReader((P/(tag+'.csv')).open())]

def sample(args):
    if args.stage=='coarse':
        return list(dict.fromkeys([tuple(DEFAULT),*(
            (f,v,d,k,r,b,m if v else 14,0)
            for f,v,d,k,r,b,m in product([0,1,2],[0,1,2],[0,1,2],[0,1],[0,1,2],[0,1],[8,18]) if f or v)]))
    rows=read('coarse')
    b=rows[0]
    def d(x,k):return x[k]-b[k]
    goals=[
        lambda x:x['N_wins']+x['R_wins'],
        lambda x:min(d(x,'N_wins'),d(x,'R_wins')),
        lambda x:x['N_wins'],
        lambda x:x['R_wins'],
        lambda x:x['N_mixed']+x['R_mixed'],
        lambda x:(x['N_wins']+x['R_wins'])-2*(x['N_entryKO']+x['R_entryKO']),
    ]
    chosen={0}
    for score in goals:
        for cls in ('f','v','fv'):
            def group(x):return 'fv' if x['forced'] and x['defensive']else'f' if x['forced']else'v'
            chosen.update(x['id']for x in sorted([q for q in rows[1:]if group(q)==cls],key=score,reverse=True)[:args.top])
    return [tuple(x[k] for k in AXES)for x in rows if x['id'] in chosen]

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stage', choices=['coarse','refine'])
    parser.add_argument('start',type=int)
    parser.add_argument('pairs',type=int)
    parser.add_argument('--jobs',type=int,default=5)
    parser.add_argument('--top',type=int,default=6)
    a=parser.parse_args()
    assert 0<a.start<2**31-a.pairs and a.pairs>0 and a.jobs>0 and a.top>0
    P.mkdir(parents=True,exist_ok=True)
    source=P/'grid.c'
    source.write_text(SRC)
    app=P/'grid'
    subprocess.run(['cc','-O3','-Inativo',source,'-o',app],check=True)
    configs=sample(a)
    out=P/(a.stage+'.csv')
    metrics=('wins','draw','switch','boostKo','entryKO','return','skip','mixed')
    header=['id',*AXES,*[pre+k for pre in ('N_','R_')for k in metrics]]
    print('START',a.stage,len(configs),a.start,a.pairs,len(configs)*32*a.pairs,flush=True)
    def cases(i):
        launch=[app,str(a.start),str(a.pairs)]
        ids=list(range(i,len(configs),a.jobs))
        raw=subprocess.check_output(launch,text=True,input=''.join(' '.join(map(str,(j,*configs[j])))+'\n'for j in ids))
        vals=list(csv.reader(raw.splitlines()))
        assert [int(r[0]) for r in vals]==ids
        rows=[[ix,*configs[ix],*list(map(int,r[1:]))]for ix,r in zip(ids,vals)]
        print('DONE',a.stage,i,len(rows),flush=True)
        return rows
    with ThreadPoolExecutor(a.jobs) as pool:
        rows=sorted(x for block in pool.map(cases,range(min(a.jobs,len(configs)))) for x in block)
    with out.open('w',newline='') as f:
        writer=csv.writer(f,lineterminator='\n');writer.writerow(header);writer.writerows(rows)
    print(out,'base',rows[0],flush=True)
    for x in sorted(rows,key=lambda x:x[9]+x[17],reverse=True)[:6]:print('RANK',x[0],x[1:9],x[9],x[17],x[9]+x[17])

if __name__=='__main__':main()

