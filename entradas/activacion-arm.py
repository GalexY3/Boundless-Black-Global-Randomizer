"""Reproduce the public bins of an actual lab trigger in the compiled Thumb classifier."""
from pathlib import Path
import struct,sys
test=Path('nativo/test-challenge.py').read_text()
# Run the existing setup and its stubs, then use an explicit AAPCS call.
test=test[:test.index('# Identical starting scores isolate')]
exec(compile(test,'nativo/test-challenge.py','exec'))
assert 'riesgoEntrada59' in sym
M0,M1,M2=452,707,803
def custom(stay,fee=False,known=True,weak=False):
 reset();layers.clear()
 for addr in (a,b,c):powers[addr,14]=100
 powers[a,13]=39;powers[b,13]=58;powers[c,13]=100 if not weak else 24
 powers[a,17]=powers[c,17]=0
 for m,t,w in ((M0,11,120),(M1,4,95),(M2,11,55)):
  params[m,0]=t;params[m,2]=1;params[m,3]=w
  effects[t,a]=3;effects[t,c]=2
 if fee:layers[8]=1;effects[5,c]=5;powers[c,13]=30
 cpu.mem_write(roster_addr,struct.pack('<4H',M0 if known else 0,M1 if known else 0,M2 if known else 0,0))
 sp=0x23ff000
 for i,v in enumerate((0,1,a,b)):cpu.reg_write(UC_ARM_REG_R0+i,v)
 write(sp,c,roster_addr,stay)
 cpu.reg_write(UC_ARM_REG_LR,stop+1);cpu.reg_write(UC_ARM_REG_SP,sp)
 cpu.emu_start(base+sym['riesgoEntrada59']+1,stop,count=100000)
 assert cpu.reg_read(UC_ARM_REG_PC)==stop
 return cpu.reg_read(UC_ARM_REG_R0)
result={
 'restore_supported':custom(1),
 'unchanged_normal_approval':custom(0),
 'weak_reserve':custom(1,weak=True),
 'fatal_hazards':custom(1,fee=True),
 'unobserved_attacks':custom(1,known=False)
}
print(result)
assert list(result.values())==[1,0,0,0,0],result
print('OK Thumb actual: restore on observed safer line; no reversal if already accepted, fatal or weak entry, or no attacks seen.')
