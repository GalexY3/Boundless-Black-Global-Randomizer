.syntax unified
.arch armv5te
.thumb
.text
@ Overlay 36, FieldEncounter_GenPID + 0x46. r5 = EncounterManager.
ldr r0,[r5]
bl 0x02017354
movs r1,#114
mov r8,r8
movs r2,#1
movs r3,#4
bl 0x0200842c
cmp r0,#0
bne force
ldrb r0,[r4,#6]
movs r1,#2
subs r1,r1,r0
b normal
force:
movs r1,#1
normal:
str r1,[sp,#4]
movs r0,#2
str r0,[sp]
ldrh r1,[r4]
ldrb r2,[r4,#5]
ldr r0,[r5,#32]
movs r3,r6
bl 0x02238000 @ relocated to the installed SHR1 handler
ldr r1,[sp,#4]
cmp r1,#0
beq done
ldr r2,[r5,#32]
lsrs r3,r2,#16
eors r2,r3
eors r2,r0
cmp r1,#2
beq parity
lsls r2,r2,#16
lsls r0,r0,#16
lsrs r0,r0,#16
orrs r0,r2
b done
parity:
lsls r1,r2,#31
lsls r0,r0,#1
lsrs r0,r0,#1
orrs r0,r1
done:
add sp,#8
pop {r4,r5,r6,pc}
