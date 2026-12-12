.syntax unified
.arch armv5te
.thumb
.text
@ Command 153. ScriptReadAny resolves per-run tokens before the bag check.
push {r4,r5,r6,r7,lr}
sub sp,#12
movs r4,r0
movs r5,r1
ldr r3,destination
blx r3
str r0,[sp]
movs r0,r4
movs r1,r5
ldr r3,readAny
blx r3
movs r4,r0
str r0,[sp,#4]
ldr r0,[r5,#32]
ldr r0,[r0,#8]
movs r1,#100
lsls r1,r1,#2
ldr r5,[r0,r1]
bl owned
cmp r0,#0
beq finish
ldr r6,gmax
subs r0,r4,r6
cmp r0,#30
blo small
ldr r6,mega
movs r7,#93
b draw
small:
movs r7,#30
draw:
str r7,[sp,#8]
movs r0,r7
ldr r3,random
blx r3
adds r4,r6,r0
loop:
ldr r0,last
cmp r4,r0
bne regular
ldr r4,tera
regular:
adr r1,banned
check:
ldrh r0,[r1]
cmp r0,#0
beq allowed
adds r1,#2
cmp r4,r0
beq skip
b check
allowed:
bl owned
cmp r0,#0
beq finish
skip:
subs r7,#1
beq exhausted
adds r4,#1
subs r0,r4,r6
ldr r1,[sp,#8]
cmp r0,r1
blo loop
movs r4,r6
b loop
exhausted:
ldr r4,[sp,#4]
finish:
ldr r1,[sp]
strh r4,[r1]
movs r0,#0
add sp,#12
pop {r4,r5,r6,r7,pc}
owned:
movs r0,r5
movs r1,r4
movs r2,#0
ldr r3,count
bx r3
.balign 4
destination: .word 0x021548e9
readAny: .word 0x02154911
random: .word 0x02005749
count: .word 0x02008539
mega: .word 639
last: .word 731
gmax: .word 850
tera: .word 880
banned:
@ Generator appends the excluded IDs followed by a zero halfword.
