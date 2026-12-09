// Assemble with preprocessing and define PER_RUN_FLAG for the per-save variant.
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
#ifdef PER_RUN_FLAG
    movs r4,r5
#endif
    ldr r3,read_any
    blx r3
#ifdef PER_RUN_FLAG
    movs r7,r0
    movs r0,r4
    ldr r3,get_game_data
    blx r3
    ldr r3,get_player_info
    blx r3
    ldr r3,get_full_trainer_id
    blx r3
    movs r4,r0
    movs r0,r7
#endif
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
#ifdef PER_RUN_FLAG
    // Mix the saved trainer ID with both the location and its seeded draw.
    lsls r7,r7,#16
    orrs r0,r7
    eors r0,r4
    lsrs r1,r0,#16
    eors r0,r1
    ldr r1,mix_multiplier
    muls r0,r1
    lsrs r1,r0,#16
    eors r0,r1
    ldr r1,mix_multiplier
    muls r0,r1
    lsrs r0,r0,#16
#endif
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
    .p2align 2,0
read_var: .word 0x021548e9
read_any: .word 0x02154911
#ifdef PER_RUN_FLAG
get_game_data: .word 0x02155175
get_player_info: .word 0x0201736d
get_full_trainer_id: .word 0x02008bd1
mix_multiplier: .word 0x045d9f3b
#endif
data: .word 0xdefacade
