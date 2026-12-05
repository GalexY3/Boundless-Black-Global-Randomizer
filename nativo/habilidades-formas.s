/* Boundless 1.0.1, transformation member 845 of a/0/6/5.
 * The two callers have BattleMon in r4 and the matched 18-byte rule in r5.
 * Return the mon in r0 and the paired ability in r1. The caller applies it.
 * The installer appends 135 records of six halfwords after this code.
 */
.syntax unified
.arch armv5te
.thumb
.text
.global paired_form_ability
.thumb_func
paired_form_ability:
    push {r6, lr}
    movs r0, r4
    adr r6, .Lpairs
    ldr r3, .Lrules_delta
    subs r3, r6, r3
    subs r3, r5, r3
    blo .Lfallback
    ldr r2, .Lrule_size
    cmp r3, r2
    bhs .Lfallback
.Lindex:
    cmp r3, #18
    blo .Lselect
    subs r3, #18
    adds r6, #12
    b .Lindex
.Lselect:
    cmp r3, #0
    bne .Lfallback
    ldrh r2, [r4, #0x16]           /* BattleMonCore.baseAbility */
    ldrh r1, [r6, #2]
    cmp r2, r1
    beq .Lsecond
    ldrh r1, [r6, #4]
    cmp r2, r1
    beq .Lhidden
    ldrh r1, [r6, #6]              /* Normal slot 1, including older saved abilities */
    pop {r6, pc}
.Lsecond:
    ldrh r1, [r6, #8]
    pop {r6, pc}
.Lhidden:
    ldrh r1, [r6, #10]
    pop {r6, pc}
.Lfallback:
    ldrh r1, [r5, #6]
    pop {r6, pc}

.balignw 4, 0xbf00
.Lrules_delta: .word 0xc0dec17f  /* Installer sets distance from pairs back to rules. */
.Lrule_size:   .word 135 * 18
.Lpairs:
