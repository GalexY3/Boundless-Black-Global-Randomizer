.syntax unified
.arch armv5te
.thumb
.text
@ Command 153. ScriptReadAny resolves per-run tokens before the bag check.
push {r4,r5,r6,r7,lr}
sub sp,#12
movs r4,r0
movs r5,r1
bl 0x021548e8
str r0,[sp]
movs r0,r4
movs r1,r5
bl 0x02154910
movs r4,r0
str r0,[sp,#4]
ldr r0,[r5,#32]
ldr r0,[r0,#8]
movs r5,r0
bl owned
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
bl 0x02005748
adds r4,r6,r0
loop:
movs r0,r6
adds r0,#92
cmp r4,r0
bne regular
ldr r4,gmax
adds r4,#30
regular:
#ifdef FILTER_LEGENDS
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
#endif
bl owned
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
push {r2,r3,r5,r6,r7,lr}
movs r1,#100
lsls r1,r1,#2
ldr r0,[r5,r1]
movs r1,r4
movs r2,#0
bl 0x02008538
cmp r0,#0
bne returned
movs r0,r5
bl 0x0201735c
ldr r7,[r0,#4]
adds r0,#8
movs r6,r0
movs r3,#220
str r3,[sp]
@ Keep box index in r5, box accessor on the stack.
movs r0,r5
bl 0x02017364
str r0,[sp,#4]
movs r5,#40
b test
box:
subs r5,#1
bmi missing
ldr r0,[sp,#4]
movs r1,r5
bl 0x02007e14
movs r6,r0
movs r7,#30
movs r3,#136
str r3,[sp]
test:
cmp r7,#0
beq box
ldr r0,[r6]
ldr r1,[r6,#4]
orrs r0,r1
beq nextSlot
movs r0,r6
movs r1,#6
movs r2,#0
bl 0x0201cd88
cmp r0,r4
beq returned
nextSlot:
ldr r3,[sp]
adds r6,r6,r3
subs r7,#1
b test
missing:
movs r0,#0
returned:
cmp r0,#0
pop {r2,r3,r5,r6,r7,pc}
.balign 4
mega: .word 639
gmax: .word 850
banned:
@ With FILTER_LEGENDS the generator appends excluded IDs and a zero halfword.
@ Assemble at 0x02238000. HTML relocates the external Thumb calls.
