from pathlib import Path
import struct,json
# Run from the repository root with Zig 0.17.1 on PATH.
import subprocess
from tempfile import TemporaryDirectory
with TemporaryDirectory() as tmp:
 binary=Path(tmp)/'challenge.elf'
 subprocess.run(['zig','cc','-target','thumb-freestanding-eabi','-mcpu=arm946e_s',
                 '-Oz','-g','-fno-unwind-tables','-fno-stack-protector','-nostdlib',
                 '-Wl,-e,setupHook','nativo/challenge.c','-o',str(binary)],check=True)
 elf=binary.read_bytes()
off=struct.unpack_from('<I',elf,32)[0]
secs=[struct.unpack_from('<10I',elf,off+i*40) for i in range(struct.unpack_from('<H',elf,48)[0])]
for s in secs:
 if s[2]&2:print(s[1:6])
 if s[1]!=2:continue
 st=secs[s[6]][4]
 sym={}
 for i in range(s[4],s[4]+s[5],16):
  name,v,size,t,o,ndx=struct.unpack_from('<IIIBBH',elf,i)
  if t&15!=2:continue
  name=elf[st+name:].split(b'\0')[0].decode()
  row=secs[ndx];sym[name]=(v&~1)-row[3]
  code=elf[row[4]:row[4]+row[5]]
 print(sym,len(code),code.find(bytes.fromhex('efbecefa')))


import re
assert len(code)<=0x6000-0x28e0 and code.count(bytes.fromhex('efbecefa'))==1
sym['gentle']=code.index(bytes.fromhex('efbecefa'))
for name in ['Randomizador-Boundless.html','actualizar.html']:
 p=Path(name);s=p.read_text(encoding="utf-8")
 s=re.sub('const CHALLENGE_CODE=.*','const CHALLENGE_CODE="'+code.hex()+'";',s)
 s=re.sub('const CHALLENGE_ENTRY=.*','const CHALLENGE_ENTRY='+json.dumps(sym)+';',s)
 p.write_text(s,encoding="utf-8")
