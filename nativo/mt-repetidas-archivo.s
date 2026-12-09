/* Script command 137. Read one selected reward from the ROM's script archive. */
.syntax unified
.arch armv5te
.thumb
.text
.global RerollMachineRewardFromArchive
.thumb_func
RerollMachineRewardFromArchive:
    push {r4, r5, r6, lr}
    sub sp, #8
    movs r4, r0
    movs r5, r1
    ldr r3, .Ldestination
    blx r3
    movs r6, r0
    movs r0, r4
    movs r1, r5
    ldr r3, .Litem
    blx r3
    movs r4, r0
    ldr r0, [r5, #0x20]
    ldr r0, [r0, #8]
    movs r1, #0x64
    lsls r1, r1, #2
    ldr r0, [r0, r1]
    movs r1, r4
    movs r2, #0
    ldr r3, .Lbag_count
    blx r3
    cmp r0, #0
    beq .Ldone

    ldr r0, .Lpool_count
    ldr r3, .Lrandom_index
    blx r3
    lsls r3, r0, #1
    adds r3, #4                     /* Skip the archive member's marker. */
    movs r2, #2
    str r2, [sp]
    add r0, sp, #4
    strh r4, [r0]
    movs r1, #56                    /* ARCID_EVENT_SCRIPT */
    ldr r2, .Lpool_member
    ldr r5, .Larc_read_range
    blx r5
    add r0, sp, #4
    ldrh r4, [r0]
.Ldone:
    strh r4, [r6]
    movs r0, #0
    add sp, #8
    pop {r4, r5, r6, pc}

.balign 4
.Ldestination:   .word 0x021548e9
.Litem:          .word 0x02154911
.Lbag_count:     .word 0x02008539
.Lrandom_index:  .word 0x02005749
.Larc_read_range:.word 0x0204a941
.Lpool_member:   .word 1819
.Lpool_count:    .word 0xdefacade
