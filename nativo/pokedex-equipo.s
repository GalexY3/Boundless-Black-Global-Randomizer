.syntax unified
.thumb
.text

/* Boundless retail field party menu, Pokédex app and INFO sub-screen. */
menu_options:
    push {r3, r4, r5, r6, r7, lr}
    movs r4, r0
    movs r5, r1
    movs r6, r2
    ldr r3, original_items
    blx r3
    ldr r0, work_param
    ldr r0, [r4, r0]
    ldr r0, [r0, #0x44]
    cmp r0, #0
    bne menu_done
    ldr r0, [r6]
    cmp r0, #0
    bne menu_done
    ldr r0, [r6, #4]
    cmp r0, #1                 /* Ordinary field menu with a non-egg selected. */
    beq field_items
    adr r0, state
    ldr r0, [r0, #8]           /* The overflow submenu also has a Pokédex entry. */
    cmp r0, #0
    beq menu_done
field_items:
    ldrb r6, [r5]
    cmp r6, #0
    beq menu_done
    cmp r6, #8
    bhi menu_done
    subs r6, #1
    cmp r6, #7
    beq full_menu

    /* Put the new item before Back, which the UI selects when B is pressed. */
    lsls r0, r6, #1
    adds r0, r0, r5
    ldrh r1, [r0, #2]
    cmp r1, #6
    bne menu_done
    strh r1, [r0, #4]
    movs r7, #12
    muls r7, r6, r7
    adds r7, r7, r5
    ldr r0, [r7, #0x14]
    ldr r1, [r7, #0x18]
    ldr r2, [r7, #0x1c]
    str r0, [r7, #0x20]
    str r1, [r7, #0x24]
    str r2, [r7, #0x28]
    ldrb r0, [r5]
    adds r0, #1
    strb r0, [r5]
    adr r7, label_text
    movs r0, #26
    b add_entry

full_menu:
    /* Four usable field moves fill the menu. Keep both options in a submenu. */
    movs r6, #0
    ldr r0, [r5, #0x14]
    ldr r3, string_free
    blx r3
    adr r7, overflow_text
    movs r0, #27
add_entry:
    lsls r1, r6, #1
    adds r1, r1, r5
    strh r0, [r1, #2]
    movs r0, #20
    ldrh r1, [r4]
    ldr r3, string_new
    blx r3
    movs r4, r0
    movs r1, r7
    ldr r3, string_set
    blx r3
    movs r7, #12
    muls r7, r6, r7
    adds r7, r7, r5
    str r4, [r7, #0x14]
    ldr r0, ink
    str r0, [r7, #0x18]
    movs r0, #0
    str r0, [r7, #0x1c]
menu_done:
    pop {r3, r4, r5, r6, r7, pc}

.balignw 4, 0xbf00
menu_action:
    ldr r3, [r0, #0x40]
    cmp r3, #27
    beq open_overflow
    cmp r3, #26
    bne native_action
    push {r4, r5, r6, lr}
    movs r4, r0
    ldr r5, [r4, #0x3c]
    movs r1, #5
    movs r2, #0
    movs r0, r5
    ldr r3, pokemon_param
    blx r3
    adr r6, state
    strh r0, [r6]
    movs r1, #0x6f
    movs r2, #0
    movs r0, r5
    ldr r3, pokemon_param
    blx r3
    strh r0, [r6, #2]
    movs r0, #0               /* Native summary action closes the party UI. */
    str r0, [r4, #0x40]
    movs r0, r4
    ldr r3, original_action
    blx r3
    ldr r0, work_param
    ldr r0, [r4, r0]
    movs r1, #0x7d
    str r1, [r0, #0x50]
    pop {r4, r5, r6, pc}
native_action:
    ldr r3, original_action
    bx r3

open_overflow:
    push {r4, r5, r6, lr}
    movs r4, r0
    ldr r3, begin_menu
    blx r3
    adr r5, state
    movs r0, #1
    str r0, [r5, #8]
    ldr r1, menu_pointer
    ldr r1, [r4, r1]
    adr r2, overflow_items
    movs r0, r4
    ldr r3, open_menu
    blx r3
    movs r0, #0
    str r0, [r5, #8]
    pop {r4, r5, r6, pc}

.balignw 4, 0xbf00
party_result:
    ldr r3, [r1, #0x50]
    cmp r3, #0x7d
    bne native_party_result
    push {r4, lr}
    movs r4, r0
    movs r3, #1
    str r3, [r1, #0x50]
    ldr r3, original_party_result
    blx r3
    cmp r0, #4
    bne party_result_done
    adr r3, state
    str r4, [r3, #4]
    movs r1, #1
    str r1, [r4, #0x0c]       /* Next app: the Pokédex. */
party_result_done:
    pop {r4, pc}
native_party_result:
    ldr r3, original_party_result
    bx r3

.balignw 4, 0xbf00
dex_param:
    push {r4, lr}
    movs r4, r0
    ldr r3, original_dex_param
    blx r3
    adr r3, state
    ldr r2, [r3, #4]
    cmp r4, r2
    bne dex_param_done
    movs r1, #2               /* Open on INFO. */
    strh r1, [r0, #0x0c]
dex_param_done:
    pop {r4, pc}

.balignw 4, 0xbf00
dex_result:
    push {r4, lr}
    movs r4, r0
    ldr r3, original_dex_result
    blx r3
    adr r3, state
    ldr r2, [r3, #4]
    cmp r4, r2
    bne dex_result_done
    movs r0, #0
    str r0, [r3, #4]
    str r0, [r4, #0x0c]       /* Next app: party, keeping input.partySlot. */
    movs r0, #4
dex_result_done:
    pop {r4, pc}

.balignw 4, 0xbf00
detail_queue:
    push {r4, r5, r6, lr}
    adr r4, state
    ldr r5, queue_process
    ldr r4, [r4, #4]
    cmp r4, #0
    beq queue_ready
    adr r4, state
    str r4, [r3, #8]
    movs r4, #1
    str r4, [r3, #0x0c]       /* One species at list index zero. */
queue_ready:
    blx r5
    pop {r4, r5, r6, pc}

.balignw 4, 0xbf00
detail_leave:
    adr r3, state
    ldr r3, [r3, #4]
    cmp r3, #0
    beq native_last_species
    movs r3, #1
    str r3, [r6, #0x10]       /* Close only this detail, without saving Dex cursor. */
    bx lr
native_last_species:
    ldr r3, last_species
    bx r3

.balignw 4, 0xbf00
detail_form:
    push {r4, r5, r6, r7, lr}
    sub sp, #12
    movs r4, r1
    ldr r5, [sp, #32]         /* Fifth argument: output form. */
    ldr r6, [sp, #36]
    str r5, [sp]
    str r6, [sp, #4]
    ldr r6, shown_form
    blx r6
    adr r3, state
    ldr r2, [r3, #4]
    cmp r2, #0
    beq form_done
    ldrh r2, [r3]
    cmp r2, r4
    bne form_done
    ldrh r2, [r3, #2]
    str r2, [r5]
form_done:
    add sp, #12
    pop {r4, r5, r6, r7, pc}

.balignw 4, 0xbf00
work_param:             .word 0x28c
menu_pointer:           .word 0x158
original_items:        .word 0x02211931
original_action:       .word 0x02217f9d
begin_menu:            .word 0x0219ceec + 1
open_menu:             .word 0x0219fb54 + 1
original_party_result: .word 0x02217e49
original_dex_param:    .word 0x0215bad5
original_dex_result:   .word 0x0215bb45
pokemon_param:         .word 0x0201ccf9
string_new:            .word 0x02048531
string_set:            .word 0x02048615
string_free:           .word 0x02048565
ink:                   .word 0x39e0
queue_process:         .word 0x0203a989
last_species:          .word 0x0200d201
shown_form:            .word 0x0200d3c9
state:                 .word 0, 0, 0
overflow_items:        .word 0, 6, 16
label_text:
    /* POKEDEX */
    .short 80, 79, 75, 69, 68, 69, 88, 0xffff
    .fill 10, 2, 0xffff
overflow_text:
    /* POKEMON INFO */
    .short 80, 79, 75, 69, 77, 79, 78, 32, 73, 78, 70, 79, 0xffff
    .fill 5, 2, 0xffff
