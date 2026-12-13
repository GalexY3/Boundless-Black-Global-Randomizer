.syntax unified
.thumb
.text

/* TURN_CHECK_DONE first runs with no selected battler. Evaluate each active
 * Schooling holder once there, using the owner supplied by the dispatcher. */
schooling_turn:
    push {r3-r7, lr}
    movs r7, r1
    movs r6, r2
    movs r0, #2
    ldr r3, event_var
    blx r3
    cmp r0, #31
    bne schooling_done
    movs r0, r7
    movs r1, r6
    ldr r3, get_battle_mon
    blx r3
    cmp r0, #0
    beq schooling_done
    ldrh r2, [r0, #12]
    ldr r3, wishiwashi
    cmp r2, r3
    bne schooling_done
    ldrb r2, [r0, #27]
    lsls r3, r2, #26
    bmi schooling_done
    /* A save from an old ROM can start battle in School Form. Clear its
     * remembered base form so the standard switch/faint paths reset it. */
    movs r3, #31
    bics r2, r3
    strb r2, [r0, #27]
    ldr r3, schooling_continue
    bx r3
schooling_done:
    pop {r3-r7, pc}

/* BattleMon_WriteToSrc can commit the current combat form to the player's
 * party. The form passed to the save routine must be Solo for Wishiwashi. */
.balignw 4, 0xbf00
schooling_write_back:
    cmp r2, #1
    bne write_form
    ldrb r3, [r5, #27]
    lsls r3, r3, #26
    bmi write_form
    push {r0}
    ldrh r0, [r5, #12]
    ldr r3, wishiwashi
    cmp r0, r3
    pop {r0}
    bne write_form
    movs r2, #0
write_form:
    ldr r3, party_set_param
    bx r3

/* Dynamic teams can keep the original moves of the slot while changing its
 * species. Filter those moves after the final species has been picked. */
.balignw 4, 0xbf00
aura_trainer:
    push {r4, r7, lr}
    ldrb r0, [r4]
    lsrs r1, r0, #1
    bcc trainer_next
    ldrh r1, [r6, #4]
    lsls r1, r1, #21
    lsrs r1, r1, #21
    ldr r2, morpeko
    cmp r1, r2
    beq trainer_next
    movs r1, #2
    ands r0, r1
    adds r0, #8
    adds r0, r6, r0
    ldr r7, aura_wheel
    movs r1, #0
trainer_move:
    ldrh r2, [r0, r1]
    cmp r2, r7
    bne trainer_keep
    adr r3, aura_fallbacks
trainer_candidate:
    ldrh r2, [r3]
    adds r3, #2
    movs r4, #0
trainer_unique:
    ldrh r7, [r0, r4]
    cmp r7, r2
    beq trainer_candidate
    adds r4, #2
    cmp r4, #8
    blo trainer_unique
    strh r2, [r0, r1]
    ldr r7, aura_wheel
trainer_keep:
    adds r1, #2
    cmp r1, #8
    blo trainer_move
trainer_next:
    ldr r0, [sp, #16] /* Original [sp, #4] before this helper's push. */
    adds r5, r5, r0
    pop {r4, r7, pc}

/* Redirect the legacy per-Pokémon learnset to its expanded list of protected
 * moves, replaying the instruction that reads the present move. */
.balignw 4, 0xbf00
aura_individual:
    ldrh r0, [r5]
    ldr r1, protected_list
    bx lr

.balignw 4, 0xbf00
event_var:          .word 0x021bcf71
get_battle_mon:     .word 0x021ab835
schooling_continue: .word 0x01ffcf97
party_set_param:    .word 0x0201cd1d
wishiwashi:         .word 939
morpeko:            .word 890
aura_wheel:         .word 783
protected_list:     .word 0xdec0a047
aura_fallbacks:     .hword 209, 422, 528, 9
