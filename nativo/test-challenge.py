# Run the embedded Thumb code against controlled battle engine responses.
# python nativo/test-challenge.py --league 10000 1500 [previous.html]
# python nativo/test-challenge.py --teams 83000 1000 [previous.html]
# Add --style pressure or --style scout to --teams to test other policies.
# --league uses 4 policies per seed. --teams plays both sides of each pairing.
# Keep the tuning and validation seed ranges separate. A 40-turn team cap
# counts as a draw. No items, critical hits, PP depletion or secondary effects.
import re,json,struct
from pathlib import Path
from unicorn import Uc,UC_ARCH_ARM,UC_MODE_THUMB,UC_HOOK_CODE
from unicorn.arm_const import *
import sys
style='balanced'
if '--style' in sys.argv:
 index=sys.argv.index('--style')
 style=sys.argv[index+1]
 if style not in ('balanced','pressure','scout'):raise ValueError(style)
 del sys.argv[index:index+2]
teams='--teams' in sys.argv
priority_switch='--priority-switch' in sys.argv
archive=Path(sys.argv[4]) if len(sys.argv)>4 and sys.argv[1] in ('--teams','--league') else None
if priority_switch and len(sys.argv)>2:archive=Path(sys.argv[2])
text=(archive or Path('actualizar.html')).read_text('utf8')
code=bytes.fromhex(re.search('const CHALLENGE_CODE="(.*?)"',text)[1])
sym=json.loads(re.search('const CHALLENGE_ENTRY=(.*);',text)[1])
assert archive or code.hex() in Path('Randomizador-Boundless.html').read_text('utf8')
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
for mon in (a,b,c,d):cpu.mem_write(mon+0xfc,bytes([6]*7))
publicTypes={}
layers={};item=0
mode=2
usable=[1]*4
activePP=[10]*4
reservePP=[10]*4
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
 elif pc==0x21ab834:r=d
 elif teams and pc==0x21bac40:r=foe if x==b else 12+party.index(x)
 elif teams and pc==0x21ab954:r=damage(y,z,t)
 elif teams and pc==0x21b5bec:
  if bench:cpu.mem_write(y,bytes(bench))
  r=len(bench)
 elif teams and pc==0x219d4f4:r=party[y]
 elif teams and pc==0x21b5880:r=int(any(damage(12+party.index(y),foe,m)>=45 for m in sets[12+party.index(y)]))
 elif pc==0x21bac40:r={a:12,b:foe,c:13,d:1}[x]
 elif pc==0x21bafa8:
  pair=publicTypes.get(x,(18,18))
  if teams:
   # Public typing is separate from the battle engine's opaque type-pair handle.
   i=foe if x==b else 12+party.index(x)
   pair=(typing[i],)*2
  cpu.mem_write(y,bytes([pair[0]]));cpu.mem_write(z,bytes([pair[1]]));r=0
 elif pc==0x21bac44:r=25
 elif pc==0x21bbfa8:r=last.get(x,0)
 elif pc==0x21bbfb0:r=typeSeen if x==b else attackType
 elif pc==0x21e04ec:r=ability
 elif pc==0x21bacc0:r=moves[y]
 elif pc==0x21bad84:r=reservePP[y] if x==c else activePP[y]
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
# Skip instruction callbacks inside the patch, intercept only engine calls.
cpu.hook_add(UC_HOOK_CODE,mock,begin=0x2000000,end=base-1)
cpu.hook_add(UC_HOOK_CODE,mock,begin=base+len(code),end=0x23ffffff)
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
def reset():
 global turn,foe,typeSeen,attackType,ability
 seen_base=0x2186320 if 'effectiveMove' in sym else 0x2186000 if 'priorityThreat' in sym else 0x2185e00
 cpu.mem_write(seen_base,bytes(0x218683c-seen_base))
 for mon in (a,b,c,d):cpu.mem_write(mon+0xfc,bytes([6]*7))
 write(ctx+0x9c,1);write(ctx+0x98,0);write(ctx+0xcc,0)
 write(ctx+0x14,100,100,100,100)
 publicTypes.clear();last.clear();params.clear();priority.clear();accuracy.clear();powers.clear();effects.clear()
 turn=0;foe=0;attackType=1;typeSeen=0;ability=0

if priority_switch:
 def case(revealed=False,boost=False,damage=115,resist=True,ours=0,theirs=1,attack=183,kind=1,move_type=1,full=False):
  global moves,hits,typeSeen
  reset()
  moves=[33,98,4,182]
  hits={33:120,98:105,attack:damage,4:0,182:0}
  priority[98]=ours;priority[attack]=theirs
  params[attack,0]=move_type;params[attack,2]=kind;params[attack,3]=40
  typeSeen=move_type
  powers[a,12]=80
  publicTypes[b]=(9,9)
  effects[move_type,a]=4;effects[move_type,c]=2 if resist else 3
  if boost:cpu.mem_write(b+(0xfc if kind==1 else 0xfe),bytes([8]))
  if full:
   for move in (14,33,53,182):
    last[b]=move
    rank()
  if revealed:last[b]=attack
  return switch()
 results=[case(revealed=True),case(boost=True),case(),case(boost=True,damage=30),
          case(boost=True,resist=False),case(revealed=True,ours=1),
          case(revealed=True,ours=1,theirs=2),
          case(boost=True,attack=425,move_type=7),
          case(boost=True,attack=909,kind=2,move_type=12),
          case(boost=True,attack=425,move_type=7,full=True)]
 print('Priority switch decisions:',results)
 if not archive:assert results==[1,1,0,0,0,0,1,1,1,0]
 sys.exit()


# Optional quick league. Both sides start with full HP. Simulated damage,
# speeds and enemy policies are controlled inputs, not full game mechanics.
def duel(seed,style):
 global moves,hits,turn,foe
 import random
 rng=random.Random(seed)
 reset()
 moves=[33,53,98,245]
 speed=rng.choice([50,90])
 powers[a,12]=speed
 priority.update({98:1,245:2,183:1})
 for m in moves:params[m,3]=80
 accuracy.update({33:rng.choice([70,80,90]),53:100,98:100,245:rng.choice([85,100])})
 hits={33:rng.randint(48,102),53:rng.randint(30,75),98:rng.randint(18,45),
       245:rng.randint(15,38),89:rng.randint(36,85),183:rng.randint(16,43)}
 hp=100
 team=[100,100] if style=='pivot' else [100]
 # Fixed random rolls per side and turn for paired comparisons.
 rolls=[(rng.randrange(100),rng.randint(100,117),rng.randint(100,117)) for _ in range(12)]
 for turn,(chance,our_roll,their_roll) in enumerate(rolls):
  powers[a,13]=hp;powers[b,13]=team[foe]
  scores=rank()
  move=moves[max(range(4),key=scores.__getitem__)]
  reply=89
  if style=='priority' and hp<=hits[183]:reply=183
  if style=='alternate' and turn%2:reply=183
  if style=='pivot' and turn%2 and team[1-foe]>0:
   foe=1-foe
   reply=0
  first=not reply or (priority.get(move,0),speed)>(priority.get(reply,0),60)
  last[a]=move;last[b]=reply
  if not first:hp-=hits[reply]*their_roll//100
  if hp<=0:return 0
  if chance<accuracy[move]:team[foe]-=hits[move]*our_roll//100
  if team[foe]<=0:
   if len(team)==1 or team[1-foe]<=0:return 1
   foe=1-foe;last[b]=0
  elif first and reply:hp-=hits[reply]*their_roll//100
  if hp<=0:return 0
 return 0

# Synthetic 3v3 with simultaneous choices. The opponent sees public types,
# HP, speed estimates and revealed attacks, never the pending CPU action.
party=[a,c,d]
def damage(src,dst,m):
 if m==14:return 0
 eff=effects[params[m,0],100+dst if dst<12 else party[dst-12]]
 return strength[src,m]*(1+boost[src])*(1<<eff)//8

def match(seed,mirror):
 global turn,foe,moves,bench,sets,boost,strength,typeSeen,attackType,typing
 import random
 rng=random.Random(seed)
 reset()
 ids=[0,1,2,12,13,14]
 types=[9,10,11]
 # Each side has a lead, defensive pivot and fast priority cleaner.
 def team():
  order=rng.sample(types,3)
  return [(t,rng.randint(35,55),rng.randint(23,38),rng.randint(15,28),
           rng.randint(55,95)+(25 if i==2 else 0),rng.choice(types)) for i,t in enumerate(order)]
 sides=[team(),team()]
 if mirror:sides.reverse()
 typing={};sets={};strength={};speed={};boost=dict.fromkeys(ids,0);hp=dict.fromkeys(ids,100)
 known={i:[] for i in ids}
 for i,(t,p,q,r,v,cov) in zip(ids,sides[0]+sides[1]):
  typing[i]=t;speed[i]=v
  slot=100+i if i<12 else party[i-12]
  for j,mt in enumerate(types):effects[mt,slot]=[2,4,2][(j-types.index(t))%3]
  effects[0,slot]=3
  main=[7,127,75][types.index(t)]
  alt=[424,401,402][types.index(cov)]
  sets[i]=[main,alt,98,14]
  for m,ty,power in [(main,t,p),(alt,cov,q),(98,0,r),(14,0,0)]:
   params[m,0]=ty;params[m,2]=int(m!=14);params[m,3]=int(m!=14)*70
   strength[i,m]=power
 priority[98]=1
 actor=12;foe=0
 swapped=-5;previous=None;switches=0;reads=0;aiSwitches=0;setups=0
 for turn in range(40):
  # Randomness indexed by turn rather than how often a side switches.
  roll1,roll2,bluff=rng.randint(100,117),rng.randint(100,117),rng.random()
  active=party[actor-12]
  for i in ids[3:]:
   mon=party[i-12]
   powers[mon,13]=hp[i];powers[mon,12]=speed[i]
  powers[b,13]=hp[foe];powers[b,12]=speed[foe]
  write(ctx+0xbc,active,b)
  moves=sets[actor]
  bench=[i-12 for i in ids[3:] if i!=actor and hp[i]>0]
  typeSeen=params[last.get(b,0),0] if last.get(b) else 0
  attackType=params[last.get(active,0),0] if last.get(active) else 0
  # The player scouts with resistances, keeps the closer healthy,
  # and sometimes stays in or predicts the previously observed pivot.
  reserves=[i for i in ids[:3] if hp[i]>0 and i!=foe]
  def threat(i):
   seen=known[actor] or [sets[actor][0]]
   return max(damage(actor,i,m) for m in seen)
  def offense(i,dst):return max(damage(i,dst,m) for m in sets[i])
  def quality(i):return offense(i,actor)-threat(i)+hp[i]//4-(15 if i==2 else 0)
  faster=speed[foe]>speed[actor]
  finish=damage(foe,actor,98)>=hp[actor]
  hit=max(sets[foe][:3],key=lambda m:damage(foe,actor,m))
  if finish:hit=98
  pivot=None
  if style=='balanced' and reserves and not finish and not (faster and offense(foe,actor)>=hp[actor]):
   target=max(reserves,key=quality)
   if (turn-swapped>=2 and quality(target)>quality(foe)+15 and
       threat(target)<hp[target] and bluff>0.18):
    pivot=target
  if style=='balanced' and pivot is None and not finish:
   if previous and hp[previous]>0 and previous!=actor and bluff<0.33 and offense(foe,actor)>60:
    hit=max(sets[foe][:3],key=lambda m:damage(foe,previous,m));reads+=1
   elif not boost[foe] and threat(foe)*3<hp[foe] and offense(foe,actor)<hp[actor]:hit=14
  if style!='balanced':
   # Both variants commit before the CPU acts and use the same teams and
   # random rolls. Pressure values tempo. Scout anticipates a repeat pivot.
   pivot=None
   hit=max(sets[foe][:3],key=lambda m:damage(foe,actor,m))
   if finish:hit=98
   risk=threat(foe)
   kill=offense(foe,actor)>=hp[actor]
   if not finish and not (kill and faster):
    if reserves:
     target=max(reserves,key=quality)
     gap=quality(target)-quality(foe)
     if (gap>(34 if style=='pressure' else 10) and
         turn-swapped>=2 and threat(target)<hp[target] and
         (not kill or risk>=hp[foe]) and bluff>0.15):
      pivot=target
    if pivot is None:
     if (style=='scout' and previous and previous!=actor and hp[previous] and
         offense(foe,actor)>55 and bluff<0.6):
      hit=max(sets[foe][:3],key=lambda m:damage(foe,actor,m)+2*damage(foe,previous,m))
      reads+=1
     elif not faster and risk>=hp[foe] and damage(foe,actor,98)*2>=offense(foe,actor):
      hit=98
     elif not boost[foe] and risk*2<hp[foe] and not kill and (faster or risk*3<hp[foe]):
      hit=14
  change=run('switchChoice',client,active,b,client+0x300)
  if change:
   slot=cpu.mem_read(client+0x300,1)[0]
   assert slot in bench
   previous=actor;boost[actor]=0;actor=12+slot
   aiSwitches+=1;last[party[slot]]=0;move=None
  else:
   scores=rank()
   move=moves[max(range(4),key=scores.__getitem__)]
  if pivot is not None:
   boost[foe]=0;foe=pivot;last[b]=0;swapped=turn;switches+=1;hit=None
  actions=[(actor,foe,move,roll1),(foe,actor,hit,roll2)]
  if (seed+turn)%2:actions.reverse()
  for src,dst,m,roll in sorted(actions,key=lambda x:(priority.get(x[2],0),speed[x[0]]),reverse=True):
   if not m or hp[src]<=0:continue
   last[b if src<12 else party[src-12]]=m
   if m==14:
    boost[src]=min(3,boost[src]+1)
    if src>=12:setups+=1
   else:
    if m not in known[src]:known[src].append(m)
    hp[dst]=max(0,hp[dst]-damage(src,dst,m)*roll//100)
  result=(switches,reads,aiSwitches,setups)
  if not hp[foe]:
   alive=[i for i in ids[:3] if hp[i]]
   if not alive:return (1,0,0)+result
   foe=max(alive,key=quality);last[b]=0
  if not hp[actor]:
   # A switch-in can faint on the same turn. Refresh both sides before
   # asking the native replacement selector for a legal surviving slot.
   bench=[i-12 for i in ids[3:] if hp[i]]
   for i in ids[3:]:powers[party[i-12],13]=hp[i]
   powers[b,13]=hp[foe]
   typeSeen=params[last.get(b,0),0] if last.get(b) else 0
   if not bench:return (0,1,0)+result
   slots=client+0x300
   cpu.mem_write(slots,bytes(bench))
   run('replacements',client,slots,len(bench),b)
   actor=12+cpu.mem_read(slots,1)[0]
   assert hp[actor]
   last[party[actor-12]]=0
 return (0,0,1)+result

if teams:
 start,count=map(int,sys.argv[2:4])
 stats=[match(seed,mirror) for seed in range(start,start+count) for mirror in (False,True)]
 print('wins losses draws player_switches predictions cpu_switches cpu_boosts')
 print(*map(sum,zip(*stats)))
 sys.exit()
if len(sys.argv)>1 and sys.argv[1]=='--league':
 start,count=map(int,sys.argv[2:4])
 for style in ['attack','priority','alternate','pivot']:
  print(style,sum(duel(seed,style) for seed in range(start,start+count)), '/',count,flush=True)
 sys.exit()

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
 # Give the stronger opener slightly lower expected damage so that
 # only a viable priority route can put it ahead of the reliable hit.
 accuracy[1]=85
 last[b]=33;priority[3]=1;priority[33]=enemy_priority
 for m in moves[:3]:params[m,3]=80
 return rank()
line=finish(0)
assert line[0]>line[1],line
blocked=finish(1)
assert blocked[0]<blocked[1] and blocked[0]<line[0],blocked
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

reset()
moves=[33,53,98,245];hits={33:102,53:80,98:101,245:100,183:90}
priority.update({98:1,245:2,183:1})
powers[a,13]=80;last[b]=183;accuracy[245]=75
assert best(rank())==3
reset()
hits={33:52,53:60,98:10,245:15}
for m in moves:params[m,3]=80
accuracy[33]=85
assert best(rank())==1
print('OK: outrun lethal priority and break damage ties by accuracy')

reset()
moves=[33,53,98,14];hits={33:21,53:34,98:24,14:0}
params[33,0]=9;params[53,0]=10;params[14,2]=0
effects[9,100]=2
powers[c,13]=45
assert switch()==0
powers[c,13]=100
hits[53]=100
assert switch()==0
hits[53]=34
assert switch()==1
print('OK: keep a clean KO and reject an unsafe blind switch to an injured reserve')

# Fighting (1) is resisted by Poison (3). An already revealed Psychic
# attack (13) makes that same bench slot unsafe.
def defensivePivot(attack,eff,cover=None):
 global turn,typeSeen,moves,hits
 reset()
 moves=[33,53,98,14];hits={33:44,53:40,98:23,14:0,67:75,94:60}
 params[14,2]=0
 params[67,0]=attack;params[94,0]=cover
 effects[attack,a]=4;effects[attack,c]=eff
 if cover is not None:
  effects[cover,c]=4
  last[b]=94;typeSeen=cover
  rank()
  turn=1
 last[b]=67;typeSeen=attack
 return switch()
assert defensivePivot(1,2)==1
assert defensivePivot(1,2,13)==0
# Mock the engine's effectiveness, independent of the randomized type chart.
for attack in range(18):
 for eff in range(6):
  assert defensivePivot(attack,eff)==int(eff<3),(attack,eff)
 for cover in range(18):
  if cover!=attack:
   assert defensivePivot(attack,2,cover)==0,(attack,cover)
print('OK: 414 defensive pivot decisions across 18 types and revealed coverage')

reset()
moves=[33,53,98,14];hits={33:120,53:35,98:25,14:0,67:110}
params[14,2]=0
for m in moves[:3]:params[m,3]=70
powers[a,12]=50;last[b]=67;priority[98]=1
assert best(rank())==2
write(ctx+0x1c,0)
assert best(rank())==0
print('OK: use priority before a lethal hit, retain KO with priority disabled')

# A slower attacker can lose before its nominal KO. Use either revealed
# type as a prior, unless priority already secures the finish.
def openingPivot(pair,quick=22):
 global hits,moves
 reset()
 moves=[33,53,98,14];hits={33:24,53:68,98:quick,14:0}
 powers[b,13]=60;powers[b,12]=80
 powers[c,12]=95
 params[33,0]=9;params[53,0]=10;params[14,2]=0
 effects[9,100]=2;priority[98]=1
 publicTypes[b]=pair
 effects[1,a]=4;effects[3,a]=2
 return switch()
assert openingPivot((3,3))==0
assert openingPivot((1,3))==openingPivot((3,1))==1
assert openingPivot((1,3),60)==0
print('OK: both public types, slower attacker, guaranteed priority KO')

# Native stage bytes are neutral at 6. A fast healthy bench with coverage
# exists, but an ordinary neutral matchup should not trigger a reset.
def weakened(stage,category,move,slow=True,enemy=6):
 global moves,hits
 reset()
 moves=[33,53,98,4];hits={33:38,53:34,98:18,4:0}
 for m in moves[:3]:params[m,2]=category
 params[move,2]=0;last[b]=move
 powers[a,12]=25 if slow else 90;powers[c,12]=95
 cpu.mem_write(a+0xfc,bytes([stage]))
 cpu.mem_write(b+0xfc,bytes([enemy]))
 return switch()
assert weakened(6,1,182)==0
assert weakened(4,1,182)==1 and weakened(4,2,182)==0
assert weakened(5,1,45)==1 and weakened(5,2,45)==0
assert weakened(6,1,14)==0
assert weakened(6,1,182,enemy=7)==1
reset()
moves=[33,98,114,4];hits={33:38,98:15}
priority[98]=1;params[114,2]=params[14,2]=0;last[b]=0
cpu.mem_write(b+0xfe,bytes([7]))
assert best(rank())==2
reset()
powers[a,13]=19;powers[a,12]=40
moves=[33,98,4,182];hits={33:70,98:15}
priority[98]=1
assert best(rank())==0
print('OK: stage drops, reduced speed, opposing setup, Haze and nonlethal priority')

def dragon(roll):
 global moves,hits,turn,foe,attackType
 reset()
 moves=[517,58,98,4];hits={517:90,58:28,98:10}
 for m,t,p in [(517,9,100),(58,14,90),(98,0,40)]:
  params[m,0]=t;params[m,3]=p
 accuracy[517]=50;effects[9,100]=4;effects[9,101]=2;effects[14,101]=4
 write(ctx+0xcc,roll)
 rank()
 turn=1;foe=1;last[a]=517;attackType=9;rank()
 turn=2;foe=0;last[a]=58;attackType=14
 return best(rank())
assert {dragon(i) for i in range(4)}=={0,1}
print('OK: vary Inferno vs Ice Beam after one revealed Dragon pivot')

# Exercise the early read with public types present and a synthetic chart.
# Every attack type gets every distinct alternative coverage type.
for attack in range(18):
 for cover in range(18):
  if attack==cover:continue
  reset()
  moves=[517,58,98,4];hits={517:90,58:28,98:10}
  for m,t,p in [(517,attack,100),(58,cover,90),(98,attack,40)]:
   params[m,0]=t;params[m,3]=p
  accuracy[517]=50
  effects[attack,100]=4;effects[attack,101]=2;effects[cover,101]=4
  publicTypes[b]=(attack,attack);publicTypes[a]=(cover,cover)
  write(ctx+0xcc,1)
  rank()
  turn=1;foe=1;last[a]=517;attackType=attack;rank()
  turn=2;foe=0;last[a]=58;attackType=cover
  assert best(rank())==1,(attack,cover)
print('OK: 306 one-pivot reads across all 18 attacking types with public types')

# Two reliable KOs. Prefer the standard move only when ahead on speed
# and the opponent has not revealed a priority attack.
def priorityChoice(speed,reply,life,quick,normal):
 global moves,hits
 reset()
 publicTypes[b]=(9,9)
 moves=[33,98,4,182]
 for m in moves[:2]:params[m,3]=60
 priority[98]=1;priority[183]=1
 hits={33:normal,98:quick,183:30,53:110}
 powers[a,12]=speed;powers[a,13]=life
 last[b]=reply
 return best(rank())
assert priorityChoice(90,0,100,105,125)==0
assert priorityChoice(90,183,100,105,125)==1
assert priorityChoice(40,0,100,105,125)==1
assert priorityChoice(40,0,43,15,80)==0
assert priorityChoice(40,53,43,15,80)==1
print('OK: avoid unnecessary priority, preserve emergency damage and priority races')

# The old foe's survival distinguishes a possible counter from a KO replacement.
def incoming(survived):
 global turn,foe,moves,hits
 reset()
 moves=[33,53,98,14];hits={33:44,53:34,98:18,14:0}
 for m in moves[:3]:params[m,3]=70
 params[14,2]=0
 publicTypes[b]=(9,9)
 powers[a,12]=45;powers[b,12]=85;powers[d,13]=100 if survived else 0
 rank()
 turn=1;foe=1;last[a]=33
 return best(rank())
assert incoming(False)==3
assert incoming(True)!=3
print('OK: respect a possible counter on entry, distinguish KO replacements')

# Bench coverage must reflect attacks with PP, not the reserve's typing.
reset()
moves=[33,53,0,0]
params[33,3]=40
params[53,3]=90
params[53,0]=9
effects[9,100]=4
assert run('benchPressure',c,b,0x2186320)==9
reservePP[1]=0
assert run('benchPressure',c,b,0x2186320)==2
reservePP[0]=0
assert run('benchPressure',c,b,0x2186320)==0
print('OK: switch coverage ignores depleted moves')

# A high-power attack can be the best immediate hit even if it is
# unsafe to assume two uses. A veto or a secure KO still takes precedence.
reset()
moves=[33,38,53,4]
publicTypes[b]=(9,9)
params[33,3]=60
params[38,3]=120
params[53,3]=90
hits={33:35,38:82,53:40,4:0}
assert best(rank())==1
hits[53]=104
assert best(rank())==2
hits[53]=40
params[38,4]=40
assert best(rank())==2
reset()
moves=[33,86,4,182]
params[33,3]=70
params[86,2]=0
publicTypes[b]=(9,9)
powers[a,12]=35
hits={33:35,86:0,4:0,182:0}
assert best(rank())==1
hits[33]=120
assert best(rank())==0
print('OK: immediate recoil damage, accuracy, speed control and KO')

reset()
moves=[566,33,4,182]
params[566,3]=90
params[33,3]=40
hits={566:140,33:110}
item=0
assert best(rank())==1
hits[33]=55
powers[a,12]=80
publicTypes[b]=(9,9)
assert best(rank())==1
item=271
assert best(rank())==0
assert run('needsCharge',507,a)==1
item=0
assert run('needsCharge',566,a)==1
print('OK: charge turn, immediate KO, Power Herb and Sky Drop')

reset()
moves=[38,33,4,182]
params[38,3]=120
params[33,3]=40
publicTypes[b]=(9,9)
powers[a,12]=35
hits={38:144,33:110}
assert best(rank())==1
hits[33]=48
assert best(rank())==0
print('OK: avoid recoil when a regular attack also finishes')

# With the speed advantage, take the KO. A safe hit below KO range
# leaves room for a matching setup even at 60 percent HP.
reset()
moves=[33,14,4,182]
params[33,3]=70
params[14,2]=0
publicTypes[b]=(9,9)
powers[a,12]=90
powers[a,13]=60
hits={33:55,14:0,4:0,182:0}
assert best(rank())==1
hits[33]=120
assert best(rank())==0
print('OK: setup window at 60 percent and secure fast KO')

def opener(shown=0,kill=False):
 global moves,hits,ability,turn
 reset()
 moves=[252,33,4,182]
 params[252,3]=40
 params[33,3]=70
 priority[252]=3
 publicTypes[b]=(9,9)
 hits={252:21,33:110 if kill else 58}
 ability=shown
 turn=1
 first=best(rank())
 turn=2
 return first,best(rank())
assert opener()==(0,1)
for item in (220,287,297):
 assert opener()==(1,1)
item=0
assert opener(39)==(1,1)
assert opener(19)==(1,1)
assert opener(kill=True)==(1,1)
print('OK: Fake Out only on entry, flinch immunity, guaranteed KO')

def precisePair(reply):
 global moves,hits
 reset()
 moves=[33,53,4,182]
 params[33,3]=70
 params[53,3]=95
 accuracy[53]=85
 publicTypes[b]=(9,9)
 powers[a,12]=80
 hits={33:51,53:68,44:reply}
 last[b]=44
 return best(rank())
assert precisePair(35)==0
assert precisePair(95)==1
print('OK: accurate two-hit line only when surviving the reply')

# Same attacker and target, but a revealed reply changes the best line.
def responseLine(reply,benchHP=0):
 global moves,hits,turn,foe,attackType
 reset()
 moves=[33,53,4,182]
 params[33,3]=70
 params[53,3]=95
 params[53,0]=9
 params[105,2]=params[349,2]=params[14,2]=0
 params[105,26]=50
 publicTypes[b]=(9,9)
 powers[a,12]=80
 hits={33:51,53:68,44:55}
 last[b]=44
 if reply=='switch':
  hits[33]=65;hits[53]=53
  effects[0,101]=0
  powers[d,13]=benchHP
  rank()
  turn=1;foe=1;last[a]=33;attackType=0;rank()
  turn=2;foe=0;last[a]=53;attackType=9
 else:
  accuracy[53]=85
  rank()
  turn=1;last[b]=reply
 return best(rank())
assert responseLine(44)==0
assert responseLine(105)==1
assert responseLine(349)==responseLine(14)
assert responseLine(14)==0
assert responseLine('switch',0)==0
assert responseLine('switch',100)==1
assert responseLine('switch',150)==0
print('OK: distinguish attack, recovery, setup and switch with observed HP')

def thirdTurn(damage,pp):
 global moves,hits
 reset()
 moves=[33,53,4,182]
 params[33,3]=70
 params[53,3]=90
 accuracy[53]=85
 publicTypes[b]=(9,9)
 powers[a,12]=80
 activePP[0]=pp
 hits={33:34,53:43,44:damage}
 last[b]=44
 return rank()[0]
assert thirdTurn(28,3)>thirdTurn(28,2)
assert thirdTurn(46,3)==thirdTurn(28,2)
assert thirdTurn(0,3)==thirdTurn(28,2)
activePP[0]=10
print('OK: third turn requires PP, known damage and survival')

# First-turn attacks cannot reappear after an opponent change, even if
# the attacker has no recorded last move (sleep, flinch, Protect).
for move in (252,660):
 reset()
 moves=[move,33,4,182]
 params[move,3]=90
 params[33,3]=40
 priority[move]=2
 hits={move:140,33:50}
 publicTypes[a]=(6,18);publicTypes[b]=(9,18)
 turn=1
 assert best(rank())==0
 turn=2;foe=1
 assert rank()[0]==0
reset()
moves=[485,33,4,182]
params[485,3]=120;params[33,3]=40
hits={485:140,33:50}
for own,enemy,valid in [((0,18),(9,18),False),((1,2),(3,2),True),((1,2),(2,3),True),((1,2),(3,4),False)]:
 publicTypes[a]=own;publicTypes[b]=enemy
 assert (best(rank())==0)==valid
print('OK: Fake Out, First Impression and both Synchronoise types')
reset()
moves=[33,364,4,182]
params[33,3]=80;params[364,3]=30
params[182,2]=0
hits={33:75,364:15,44:35}
publicTypes[b]=(9,18)
for turn,m in enumerate([0,44,182,44]):
 last[b]=m
 scores=rank()
assert best(scores)==1,scores
turn=4;last[b]=44
assert best(rank())==0
# A different opponent cannot overwrite this one's revealed coverage.
turn=5;foe=1;last[b]=53;rank()
turn=55;foe=0;last[b]=0;rank()
assert 44 in struct.unpack('<4H',cpu.mem_read(0x2186320,8))
print('OK: anticipate Protect, drop a failed read and retain long-term moves')

def leadRocks(speed,damage,existing=0,now=1):
 global moves,hits,turn
 reset()
 turn=now
 moves=[33,446,4,182]
 params[33,3]=70
 params[446,2]=0
 publicTypes[b]=(9,9)
 powers[a,12]=speed
 layers[8]=existing
 hits={33:damage,446:0,4:0,182:0}
 return best(rank())
assert leadRocks(90,35)==1
assert leadRocks(90,35,1)!=1
assert leadRocks(90,35,now=3)!=1
assert leadRocks(90,120)==0
print('OK: fast lead, existing rocks, later turns and immediate KO')

def sleepOpening(types,speed):
 global moves,hits,turn
 reset()
 turn=1
 moves=[33,79,4,182]
 params[33,3]=70
 params[79,2]=0
 publicTypes[b]=types
 powers[a,12]=speed
 hits={33:35,79:0,4:0,182:0}
 return best(rank())
assert sleepOpening((9,9),90)==1
assert sleepOpening((9,11),90)!=1
assert sleepOpening((9,9),10)!=1
print('OK: fast sleep opportunity, secondary Grass type and slower attacker')
