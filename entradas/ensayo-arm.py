"""Run existing protections then a directed matrix through the real Thumb hook."""
from pathlib import Path
src=Path('nativo/test-challenge.py')
exec(compile(src.read_text(),str(src),'exec'))
visits=0
def mark(*_):
 global visits
 visits+=1
if 'riesgoEntrada59' in sym:
 cpu.hook_add(UC_HOOK_CODE,mark,begin=base+sym['riesgoEntrada59'],end=base+sym['riesgoEntrada59'])
out=[]
for m in (0,183):
 for boost in (6,8,10):
  for ap in (35,65,120):
   for aEff in (2,3,4):
    for cEff in (0,2,3,4):
     for cHp in (24,48,80):
      for rocks in (0,1):
       for aHp in (40,96):
        reset();usable[:]=[1]*4;activePP[:]=[4]*4;reservePP[:]=[4]*4
        h={35:24,65:37,120:46}[ap]
        moves=[33,53,98,182];hits={33:h,53:h-2,98:h-5,182:0,183:18}
        attackType=3;typeSeen=1
        params[33,0]=0;params[33,3]=ap
        params[53,0]=9;params[53,3]=70
        params[98,0]=12;params[98,3]=50
        params[183,0]=1;params[183,3]=60
        benchMoves[c]=[71,0,0,0];params[71,0]=11;params[71,3]=45
        benchHits[71]=98;incomingBench[183]=16
        cpu.mem_write(b+0xfc,bytes([boost]))
        effects[1,a]=aEff;effects[1,c]=cEff;effects[5,c]=3
        effects[0,100]=3;effects[9,100]=3;effects[12,100]=1
        powers[a,12]=80;powers[a,13]=aHp;powers[b,12]=70;powers[b,13]=100
        powers[c,12]=90;powers[c,13]=cHp
        publicTypes[b]=(1,1)
        layers.clear();layers[8]=rocks
        last[b]=m;turn=2
        y=visits;s=patch_steps;z=sum(calls.values())
        k=switch()
        assert k in (0,1)
        out.append([m,boost,ap,aEff,cEff,cHp,rocks,aHp,k,read(client+0x300)[0]&255,visits-y,patch_steps-s,sum(calls.values())-z])
print('ENTRADAS_ARM '+json.dumps(out,separators=(',',':')))
