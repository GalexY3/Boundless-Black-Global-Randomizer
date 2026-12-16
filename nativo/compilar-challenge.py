from pathlib import Path
import struct,json,runpy,hashlib
profile=runpy.run_path("nativo/perfil-reto-1755.py")
# Run from the repository root with Zig 0.17.1 on PATH.
import subprocess
from tempfile import TemporaryDirectory
with TemporaryDirectory() as tmp:
 binary=Path(tmp)/'challenge.elf'
 subprocess.run(['zig','cc','-target','thumb-freestanding-eabi','-mcpu=arm946e_s',
                 '-Oz','-g','-fno-unwind-tables','-fno-stack-protector','-nostdlib',
                 '-Wl,-e,setupHook','-T','nativo/challenge.ld',*profile['FLAGS'],'nativo/challenge.c','-o',str(binary)],check=True)
 elf=binary.read_bytes()
off=struct.unpack_from('<I',elf,32)[0]
secs=[struct.unpack_from('<10I',elf,off+i*40) for i in range(struct.unpack_from('<H',elf,48)[0])]
# Move-class tables are linked into .text. ARM references them by their
# final address in overlay 170, not by their position in this ELF file.
allocated=[s for s in secs if s[2]&2]
assert len(allocated)==1 and allocated[0][3]==0x02181ee0, allocated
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
compact=int(re.search(r'^#define RETO50_LAYOUT ([01])$',Path('nativo/challenge.c').read_text(),re.M)[1])
assert compact and len(code)<=profile['CODE_LIMIT'] and code.count(bytes.fromhex('efbecefa'))==1
sym['gentle']=code.index(bytes.fromhex('efbecefa'))
sym['layout50']=1
sym['layout55']=1
print('1.7.55',len(code),'bytes, ARM SHA-256',hashlib.sha256(code).hexdigest())
for name in ['Randomizador-Boundless.html','actualizar.html']:
 p=Path(name);s=p.read_text(encoding="utf-8")
 s=re.sub('const CHALLENGE_CODE=.*','const CHALLENGE_CODE="'+code.hex()+'";',s)
 s=re.sub('const CHALLENGE_ENTRY=.*','const CHALLENGE_ENTRY='+json.dumps(sym)+';',s)
 p.write_text(s,encoding="utf-8")
