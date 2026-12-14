# Run the embedded Thumb code against controlled battle engine responses.
import re,json,struct
from pathlib import Path
from unicorn import Uc,UC_ARCH_ARM,UC_MODE_THUMB,UC_HOOK_CODE
from unicorn.arm_const import *
text=Path('actualizar.html').read_text('utf8')
code=bytes.fromhex(re.search('const CHALLENGE_CODE="(.*?)"',text)[1])
sym=json.loads(re.search('const CHALLENGE_ENTRY=(.*);',text)[1])
assert code.hex() in Path('Randomizador-Boundless.html').read_text('utf8')
cpu=Uc(UC_ARCH_ARM,UC_MODE_THUMB)
cpu.mem_map(0x2000000,0x400000)
base=0x2181ee0
ctx,a,b,c,d,client,stop=range(0x2220000,0x2227000,4096)
def write(addr,*vals):cpu.mem_write(addr,struct.pack('<'+'I'*len(vals),*vals))
def read(addr,n=1):return struct.unpack('<'+'I'*n,cpu.mem_read(addr,4*n))
cpu.mem_write(base,code)
write(base+sym['gentle'],0)
write(0x22071dc,client)
write(client,client+8)
write(ctx+0xb4,client,0,a,b)
write(ctx+0x9c,1)
write(ctx+0x94,1)
write(ctx+0x14,100,100,100,100)
turn=0;foe=0;attackType=1
layers={};item=0
mode=2
usable=[1]*4
moves=[1,2,3,4]
hits={1:30,2:100,3:110,4:0}
priority={};accuracy={};last={};params={};powers={};ability=0;typeSeen=9;effects={};allyhit=0
def mock(cpu,pc,size,user):
 if base<=pc<base+len(code):return
 x,y,z,t=[cpu.reg_read(UC_ARM_REG_R0+i) for i in range(4)]
 if pc==0x20104a4:r=client
 elif pc==0x2010528:r=mode
 elif pc==0x21bb1b4:r=powers.get((x,y),{12:60,13:100,14:100,17:0,19:0}[y])
 elif pc==0x21abc78:r=turn
 elif pc==0x21bac40:r={a:12,b:foe,c:13,d:1}[x]
 elif pc==0x21bac44:r=25
 elif pc==0x21bbfa8:r=last.get(x,0)
 elif pc==0x21bbfb0:r=typeSeen if x==b else attackType
 elif pc==0x21e04ec:r=ability
 elif pc==0x21bacc0:r=moves[y]
 elif pc==0x21bad84:r=10
 elif pc==0x2021280:r=params.get((x,y),{2:int(x not in (4,182)),4:accuracy.get(x,100),6:priority.get(x,0)}.get(y,0))
 elif pc==0x21ab954:
  assert read(cpu.reg_read(UC_ARM_REG_SP),2)==(1,0)
  r=allyhit if z==13 else hits.get(t,30)
 elif pc==0x21819fc:r=c if y==3 else d
 elif pc==0x21abe10:r=layers.get(z,0)
 elif pc==0x21bb340:r=item
 elif pc==0x219bed4:r=1
 elif pc==0x219bd80:r=read(ctx+0x98)[0]
 elif pc==0x219c5f8:r=1 if z==12 else 0
 elif pc==0x21bbfc4:r=0
 elif pc==0x219d188:r=d
 elif pc==0x219e158:r=client
 elif pc==0x21b4a24:cpu.mem_write(z,bytes(usable));r=0
 elif pc==0x21baffc:r=100+foe if x==b else x
 elif pc==0x21bd1b0:r=effects.get((x,y),3)
 elif pc==0x21b5bec:cpu.mem_write(y,bytes([2]));r=1
 elif pc==0x21b4dc4:r=0
 elif pc==0x219d4f4:r=c if y==2 else a
 elif pc==0x21b5c4c:r=0
 elif pc==0x21b5880:r=int(y==c)
 elif pc==0x21b5514:r=7
 else:raise AssertionError(hex(pc))
 cpu.reg_write(UC_ARM_REG_R0,r)
 cpu.reg_write(UC_ARM_REG_PC,cpu.reg_read(UC_ARM_REG_LR))
cpu.hook_add(UC_HOOK_CODE,mock)
def run(key,*args):
 for i,v in enumerate(args):cpu.reg_write(UC_ARM_REG_R0+i,v)
 cpu.reg_write(UC_ARM_REG_R4,ctx);cpu.reg_write(UC_ARM_REG_R5,ctx)
 cpu.reg_write(UC_ARM_REG_LR,stop+1);cpu.reg_write(UC_ARM_REG_SP,0x23ff000)
 cpu.emu_start(base+sym[key]+1,stop,count=100000)
 assert cpu.reg_read(UC_ARM_REG_PC)==stop
 return cpu.reg_read(UC_ARM_REG_R0)
def rank():
 write(ctx+4,100,100,100,100)
 run('scoreHook')
 return read(ctx+4,4)
def switch():return run('switchChoice',client,a,b,client+0x300)
mode=1
assert rank()==(100,)*4 and switch()==7
mode=2
assert run('setupHook')==0x107
accuracy[3]=75
assert rank()[1]>rank()[2]>400
priority[3]=1;accuracy[3]=100
assert rank()[2]>rank()[1]
write(ctx+0x18,0);assert rank()[1]==100
write(ctx+0x18,100)
last[a]=4
assert rank()[3]<100
moves[3]=182;powers[a,17]=3;last[a]=0
assert rank()[3]>100
write(ctx+0x98,1)
assert run('setupHook')==0x187
params[3,27]=4;allyhit=101
assert rank()[2]==1
powers[c,17]=140
assert rank()[2]>400
write(ctx+0x98,0)
last[b]=10;effects[9,a]=4;effects[9,c]=2
assert switch()==0
usable=[1,0,0,1]
assert switch()==1
usable=[1]*4
hits[2]=hits[3]=30
assert switch()==0
turn+=2
assert switch()==1 and cpu.mem_read(client+0x300,1)==bytes([2])
typeSeen=10;effects[10,c]=4
rank();typeSeen=9;turn+=2
assert switch()==0
ability=26;hits[1]=0;params[1,0]=4
assert rank()[0]==1
ability=0
assert rank()[0]==1
write(ctx+0x9c,0)
assert rank()==(100,)*4
print('OK: Challenge ARM hooks, KO, accuracy, priority, legal slots, status, doubles, ability memory, switch coverage and fallback')

# Identical starting scores isolate the patch from the native Expert scripts.
def reset():
 global turn,foe,typeSeen,attackType,ability
 cpu.mem_write(0x2184e00,bytes(2560))
 write(ctx+0x9c,1);write(ctx+0x98,0);write(ctx+0xcc,0)
 write(ctx+0x14,100,100,100,100)
 last.clear();params.clear();priority.clear();accuracy.clear();powers.clear();effects.clear()
 turn=0;foe=0;attackType=1;typeSeen=0;ability=0

def loop(attack,cover,resistance=0,disabled=False,breakPattern=False,double=False):
 global turn,foe,attackType,moves,hits
 reset()
 write(ctx+0x98,int(double))
 moves=[370,242,157,182]
 for m,t in zip(moves,[attack,cover,5,0]):
  params[m,0]=t;params[m,3]=80
 effects[attack,100]=3;effects[attack,101]=resistance;effects[cover,101]=4
 records=[];hp=220
 if disabled:write(ctx+0x18,0)
 for turn in range(7):
  foe=turn%2 if turn<5 or not breakPattern else 0
  powers[b,13]=hp if foe==0 else 135
  hits={370:244 if not foe else 0,242:55 if not foe else 136,157:41,182:0}
  scores=rank();pick=max(range(4),key=lambda i:scores[i] if not(disabled and i==1) else -1)
  last[a]=moves[pick];attackType=params[moves[pick],0]
  records.append((foe,moves[pick],scores))
  if foe:hp-=55
 return records
for attack in range(18):
 for cover in range(18):
  if attack==cover:continue
  for res in (0,1,2):
   picks=[r[1] for r in loop(attack,cover,res)]
   assert picks[:5]==[370,242,370,242,242],(attack,cover,res,picks)
assert loop(1,16,disabled=True)[4][1]==157
assert loop(1,16,breakPattern=True)[5][1]==370
print('918 synthetic attack/coverage/resistance combinations OK, plus unavailable move and broken pattern')
reset()
moves=[1,2,14,269];hits={1:130,2:60}
params[14,2]=params[269,2]=params[105,2]=0
for turn in range(5):
 last[b]=[0,182,2,182,2][turn]
 scores=rank()
assert scores[2]>scores[0],scores
reset()
moves=[1,389,14,269];hits={1:25,389:120}
params[14,2]=params[269,2]=params[105,2]=0
for turn in range(3):
 last[b]=105
 scores=rank()
assert scores[3]>scores[0] and scores[1]==1,scores
print('OK: repeated Protect/attack and recovery vs Sucker Punch')

assert loop(1,16,double=True)[4][1]==242
def passive(series, doubles=False, partner=182):
 global turn,moves,hits
 reset()
 moves=[1,2,14,269];hits={1:23,2:15,14:0,269:0}
 for m in [14,269,105,182,347]:
  params[m,2]=0
  params[m,27]=7
 write(ctx+0x98,int(doubles))
 for turn,m in enumerate([0]+series):
  last[b]=m;last[d]=partner if turn else 0
  if layers:effects[5,c]=5
  decision=switch()
  if turn<len(series):rank()
 return decision
assert passive([182,1,2,182,1,2])==1
assert passive([182,1,2,182,1,2],True,1)==0
assert passive([182,1,2,182,1,2],True,182)==1
assert passive([105,105])==1
assert passive([1,2,1,2])==0
assert passive([182,1,2,182,1])==0
assert passive([182,1,2,182,1,2,1])==0
print('OK: doubles pivot, six-turn read, passive windows, partner threat and missed forecast')

reset()
layers[8]=1;layers[6]=3;effects[5,c]=5
assert run('entryCost',client,1,c,0)==75
assert run('entryCost',client,1,c,26)==50
assert run('entryCost',client,1,c,98)==0
item=814
assert run('entryCost',client,1,c,0)==0
item=0
assert passive([105,105])==0
item=814
assert passive([105,105])==1
layers.clear();item=0
print('OK: Rocks and Spikes, Levitate, Magic Guard, Boots, costly switch rejected')

for seq in ([182,1,2,3],[182,1,2,3,1],[182,1,2,3,2,1]):
 assert passive(seq*2)==1
 assert passive(seq*2,True,182)==1
 assert passive(seq*2,True,1)==0
print('OK: 4, 5 and 6 turn cycles in singles and doubles')
reset()
moves=[566,264,3,182];hits={566:200,264:200,3:32}
params[566,0]=7;effects[7,100]=0
last[b]=33;last[a]=264
scores=rank()
assert scores[0]==scores[1]==1 and scores[2]>1,scores
reset()
moves=[1,2,3,4];hits={1:15,2:20,3:30,4:0}
effects[0,100]=2;last[b]=182
assert switch()==1
reset()
last[b]=33;typeSeen=9;effects[9,a]=4;effects[9,c]=2
slots=client+0x300
cpu.mem_write(slots,bytes([1,2]))
run('replacements',client,slots,2,b)
assert cpu.mem_read(slots,2)==bytes([2,1])
print('OK: Phantom Force immunity, interrupted Focus Punch, resisted coverage and direct replacement')

def rotation(kind=1, threat=15, hp=100, series=(0,0,1,1,0,0), doubles=False):
 global turn,foe,moves,hits
 reset()
 moves=[1,14,417,446]
 params[1,3]=80
 params[1,2]=kind
 for m in moves[1:]:params[m,2]=0
 hits={1:35,33:threat,14:0,417:0,446:0}
 powers[a,13]=hp
 write(ctx+0x98,int(doubles))
 for turn,foe in enumerate(series):
  last[b]=33 if turn%2 else 0
  last[a]=1
  scores=rank()
 return scores
def best(scores):return scores.index(max(scores))
assert best(rotation())==1,rotation()
assert best(rotation(2))==2
assert best(rotation(threat=65))==0
assert best(rotation(hp=28))==0
assert best(rotation(series=(0,0,1,1,2,2)))==0
assert best(rotation(doubles=True))==0
rotation()
for turn,foe in enumerate([0,1,1,0,0],6):
 last[a]=14 if turn==6 else 1
 scores=rank()
 assert best(scores)==(1 if turn==10 else 0),(turn,scores)
print('OK: rotation, physical/special setup, counter-read, renewed switch and unsafe windows')
def finish(enemy_priority):
 global moves,hits
 reset()
 moves=[1,2,3,4];hits={1:60,2:52,3:41,4:0,33:60}
 last[b]=33;priority[3]=1;priority[33]=enemy_priority
 for m in moves[:3]:params[m,3]=80
 return rank()
line=finish(0)
assert line[0]>line[1],line
blocked=finish(1)
assert blocked[0]==blocked[1]<line[0],blocked
print('OK: two-turn priority finish and opposing priority denial')

reset()
last[b]=33;typeSeen=9;effects[9,a]=2
def replacement():
 cpu.mem_write(slots,bytes([1,2]))
 run('replacements',client,slots,2,b)
 return cpu.mem_read(slots,1)[0]
assert replacement()==1
foe=1;typeSeen=10
rank()
foe=0;typeSeen=9;effects[10,a]=2
assert replacement()==2
effects[10,c]=2
assert replacement()==1
print('OK: preserve a unique resistance, retain original order with redundant coverage')

def stalled(threat, disable=False):
 global turn
 first=rotation(threat=threat,series=(0,0))
 assert best(first)==0
 turn=2
 if disable:write(ctx+0x18,0)
 return best(rank())
assert stalled(12)==1
assert stalled(12,True)==3
assert stalled(45)==0
assert stalled(100)==0
print('OK: punish repeated weak attacks, legal hazard fallback, no free turn after a dangerous miss')
