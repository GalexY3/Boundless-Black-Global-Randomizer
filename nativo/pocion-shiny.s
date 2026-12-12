.syntax unified
.arch armv5te
.thumb
.text
@ Hook at the final wild Pokémon creation call, outside the PID retry loop.
@ The caller's stack argument at sp+8 contains the selected PID.
push {r0,r1,r2,r3,r4,lr}
ldr r0,[r5]
bl 0x02017354
movs r1,#114
movs r2,#1
movs r3,#4
bl 0x0200842c
cmp r0,#0
beq create
ldr r0,[sp,#12]
ldr r1,[sp,#32]
lsrs r2,r0,#16
eors r0,r2
eors r0,r1
lsls r0,r0,#16
lsls r1,r1,#16
lsrs r1,r1,#16
orrs r0,r1
str r0,[sp,#32]
create:
ldr r0,[sp,#20]
mov lr,r0
pop {r0,r1,r2,r3,r4}
add sp,#4
push {r3}
ldr r3,constructor
mov r12,r3
pop {r3}
bx r12
.balign 4
constructor: .word 0x0201c465
