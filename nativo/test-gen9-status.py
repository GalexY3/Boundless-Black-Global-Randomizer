from unicorn import *
from unicorn.arm_const import *
import struct,sys,subprocess
# Run from repo root with Python + Unicorn and Node 22. Read a generated .nds
# with the Gen 9 option enabled. No player or game data is written.
js="""
const fs=require('fs');
const core=fs.readFileSync('actualizar.html','utf8').split('<script>').pop().split('const el=id=>')[0];
eval(core+';('+async function(){
  const ed=romEditor(await fs.openAsBlob(process.argv[1]));
  const moves=await ed.read("moveData");
  insist(moves[305][10]===50&&moves[305][8]===5,"Poison Fang");
  for(const id of [47,79,95,142,147,320,464,547])
    insist(moves[id][12]===2&&moves[id][13]===4,"Sleep");
  process.stdout.write(await ed.code("ov167"));
}+')()');
"""
battle=subprocess.check_output(['node','-e',js,sys.argv[1]])
cpu=Uc(UC_ARCH_ARM,UC_MODE_THUMB);cpu.mem_map(0x2000000,0x400000)
cpu.mem_write(0x21998c0,battle)
def put(a,v):cpu.mem_write(a,struct.pack('<I',v))
def hook(c,pc,sz,_):
 if pc==0x21bd0c0:
  assert c.reg_read(UC_ARM_REG_R0)==100
  c.reg_write(UC_ARM_REG_R0,roll)
 elif pc==0x21bbac4:c.reg_write(UC_ARM_REG_R0,0)
 elif pc==0x21bba38:pass
 elif pc==0x20787a8:
  addr=c.reg_read(UC_ARM_REG_R0);n=c.reg_read(UC_ARM_REG_R2)
  c.mem_write(addr,bytes(n))
 else:return
 c.reg_write(UC_ARM_REG_PC,c.reg_read(UC_ARM_REG_LR))
cpu.hook_add(UC_HOOK_CODE,hook)
def run(pc,a,b=0):
 cpu.reg_write(UC_ARM_REG_R0,a);cpu.reg_write(UC_ARM_REG_R1,b)
 cpu.reg_write(UC_ARM_REG_SP,0x23ff000);cpu.reg_write(UC_ARM_REG_LR,0x2220001)
 cpu.emu_start(pc+1,0x2220000,count=2000)
 assert cpu.reg_read(UC_ARM_REG_PC)==0x2220000
 return cpu.reg_read(UC_ARM_REG_R0)
for pos,expected in [(0x21a3c5c,25),(0x21a3e34,33),(0x21a3ed2,20)]:
 count=0
 for roll in range(100):count+=run(0x21bd304,cpu.mem_read(pos,1)[0])
 print(hex(pos),count);assert count==expected
mon=0x2230000
for turns in [2,3,4]:
 cpu.mem_write(mon,bytes(1024));put(mon+0x24,turns*8+2)
 for i in range(1,turns+1):
  awake=run(0x21bb930,mon)
  assert awake==(i==turns)
  if i==1:run(0x21bbbb8,mon,0)
 print('Sleep incl switch after first tick',turns-1)
import itertools
def facade(c,pc,size,user):
 if pc==0x21bbaa8:v=status
 elif pc==0x21bb1b4:
  assert c.reg_read(UC_ARM_REG_R1)==17
  v=ability
 else:return
 c.reg_write(UC_ARM_REG_R0,v)
 c.reg_write(UC_ARM_REG_PC,c.reg_read(UC_ARM_REG_LR))
cpu.hook_add(UC_HOOK_CODE,facade)
n=0
for move,status,ability,category,value in itertools.product([1,262,263,264,519,775],[0,1,2,3,4,5],[0,62],[1,2],[1,2,55,120,255]):
 put(mon,move)
 cpu.reg_write(UC_ARM_REG_R0,value);cpu.reg_write(UC_ARM_REG_R4,mon)
 cpu.reg_write(UC_ARM_REG_SP,0x23ff000);put(0x23ff010,category);put(0x23ff004,mon)
 cpu.emu_start(0x21a5a71,0x21a5a9a,count=30)
 expected=value//2 if category==1 and status==4 and ability!=62 and move!=263 else value
 assert cpu.reg_read(UC_ARM_REG_R4)==expected,(move,status,ability,category,value)
 n+=1
print(n,'burn cases OK, including physical, special, Guts and Facade')
