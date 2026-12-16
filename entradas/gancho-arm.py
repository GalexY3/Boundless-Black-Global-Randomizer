"""Directed integration: compare complete native switchChoice with old and new binaries."""
from pathlib import Path
import itertools,struct,json
src=Path('nativo/test-challenge.py').read_text()
exec(compile(src[:src.index('# Identical starting scores isolate')],'nativo/test-challenge.py','exec'))
out=[]
for hp,foeHP,basePow,resPow,incoming,bs,realType in itertools.product(
 (36,45,64),(48,59,75),(85,135,160),(25,40,65),(12,24),(6,8),(3,4)):
 reset();layers.clear();usable[:]=[1]*4;activePP[:]=reservePP[:]=[10]*4
 turn=3
 moves=[33,53,0,0];hits={33:(foeHP*11)//20,53:foeHP//2,452:incoming,707:incoming-2,803:incoming-3}
 benchMoves[c]=[85,0,0,0];benchMoves[d]=[0,0,0,0];benchHits[85]=110
 incomingBench[452]=9;incomingBench[707]=7;incomingBench[803]=7
 for x,k,y,pw in [(33,0,1,basePow),(53,9,2,120),(85,12,2,resPow),(452,11,1,120),(707,4,1,95),(803,11,1,55)]:
  params[x,0]=k;params[x,2]=y;params[x,3]=pw;accuracy[x]=100
 powers[a,13]=hp;powers[b,13]=foeHP;powers[c,13]=100
 powers[a,12]=73;powers[b,12]=76;powers[c,12]=100
 for mon in (a,b,c):powers[mon,14]=100
 publicTypes[b]=(10,18);effects[10,a]=realType;effects[10,c]=3
 effects[11,a]=4;effects[11,c]=2;effects[4,a]=3;effects[4,c]=2
 effects[0,100]=3;effects[9,100]=3;effects[12,100]=3
 cpu.mem_write(b+0x100,bytes([bs]))
 cpu.mem_write(roster_addr,struct.pack('<4H',452,707,803,0))
 last[b]=452;typeSeen=11;attackType=0
 val=switch()
 out.append([hp,foeHP,basePow,resPow,incoming,bs,realType,val,read(client+0x300)[0]&255])
print('FULL_SWITCH59 '+json.dumps(out,separators=(',',':')))
