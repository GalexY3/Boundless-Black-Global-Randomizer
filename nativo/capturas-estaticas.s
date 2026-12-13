/* Capture keys 832–1023 are reserved for tagged static encounter scripts. */
.syntax unified
.thumb
.text

/* Both scripted wild battle commands read the level at VM.pc. Tag only
 * literal levels in the reserved 0xa000–0xffff operand range. */
read_level:
    ldr r2, [r0, #32]
    ldrb r3, [r2, #1]
    cmp r3, #160
    bhs tagged_level
    movs r2, #0
    adr r3, pending
    str r2, [r3]
    ldr r3, original_read
    bx r3
tagged_level:
    push {r4}
    ldrb r4, [r2]
    adds r2, #2
    str r2, [r0, #32]
    lsls r0, r4, #25
    lsrs r0, r0, #25
    subs r3, #160
    lsls r3, r3, #1
    lsrs r4, r4, #7
    adds r3, r3, r4
    ldr r4, bit_tag
    adds r3, r3, r4
    adr r2, pending
    str r3, [r2]
    pop {r4}
    bx lr

/* Stamp the encounter key into the unused high half of capturedSlot/
 * commonVersion word, after the BattleSetup has been initialized.
 * The standard hook is at the constructor’s final call, where r2 is the
 * setup pointer. At the constructor entry itself r2 is the level. */
.balignw 4, 0xbf00
stamp_standard:
    push {r0, r1, r3}
    ldr r1, standard_event
    b stamp
.balignw 4, 0xbf00
stamp_alternate:
    push {r0, r1, r3}
    ldr r1, alternate_event
    b stamp
stamp:
    mov r12, r1
    adr r0, pending
    ldr r1, [r0]
    movs r3, #0
    str r3, [r0]
    cmp r1, #0
    beq forward
    movs r3, #174
    strh r1, [r2, r3]
forward:
    pop {r0, r1, r3}
    bx r12

/* The Nuzlocke battle initialization keeps BattleSetup in r4. */
.balignw 4, 0xbf00
capture_key:
    ldr r2, bit_tag
    movs r3, #174
    ldrh r3, [r4, r3]
    subs r3, r3, r2
    cmp r3, #191
    bhi normal_place
    lsrs r2, r2, #4
    adds r0, r3, r2
    bx lr
normal_place:
    ldr r3, original_place
    bx r3

/* Independent events use their bit even during rescue. The original handler
 * still deals with rescue opportunities in untagged battles. */
.balignw 4, 0xbf00
capture_rescue:
    lsrs r3, r6, #6
    cmp r3, #13
    bhs independent
    ldr r3, original_rescue
    bx r3
independent:
    movs r2, #0
    str r2, [r5, #12]
    adds r0, #4
    lsrs r1, r6, #3
    bx lr

.balignw 4, 0xbf00
original_read:    .word 0x02154911
standard_event:   .word 0x021686b9
alternate_event:  .word 0x021686b9
original_place:   .word 0x02018c81
original_rescue:  .word 0xdec0de01
/* 0x3400 >> 4 is the first reserved save bit (832). */
bit_tag:          .word 0x3400
pending:          .word 0
