.syntax unified
.arch armv5te
.thumb
.section .text
.global ResolveDynamicFieldReward
.thumb_func
ResolveDynamicFieldReward:
    push {r4,r5,r6,r7,lr}
    sub sp,#4
    movs r4,r0
    movs r5,r1
    ldr r3,read_var
    blx r3
    movs r6,r0
    movs r0,r4
    movs r1,r5
    ldr r3,read_any
    blx r3
    ldr r5,data
    ldrh r1,[r5,#2]
    cmp r0,r1
    bhs done

    // Header, 16-bit item pool, then pairs of draw and excluded pool index.
    ldrh r3,[r5]
    adds r5,#4
    lsls r1,r3,#1
    adds r1,r5,r1
    lsls r0,r0,#2
    adds r1,r1,r0
    ldrh r0,[r1]
    ldrh r2,[r1,#2]
    cmp r2,r3
    bhs choose
    subs r3,#1

choose:
    muls r0,r3
    lsrs r0,r0,#16
    cmp r0,r2
    blo lookup
    adds r0,#1

lookup:
    lsls r0,r0,#1
    ldrh r0,[r5,r0]
    strh r0,[r6]

done:
    movs r0,#0
    add sp,#4
    pop {r4,r5,r6,r7,pc}
    mov r8,r8
read_var: .word 0x021548e9
read_any: .word 0x02154911
data: .word 0xdefacade
