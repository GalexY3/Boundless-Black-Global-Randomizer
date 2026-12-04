.syntax unified
.arch armv5te
.thumb
.text

/* Only the two map controllers call these hooks, through their normal Y
 * input and subscreen checks. An existing registration takes precedence. */
can_use:
    push {r4, lr}
    movs r4, r0
    ldr r3, has_shortcuts
    blx r3
    cmp r0, #0
    bne can_done
    movs r0, r4
    bl get_game_data
    ldr r3, get_bag
    blx r3
    bl vial_count
can_done:
    pop {r4, pc}

.balign 4
use_y:
    push {r3-r7, lr}
    movs r4, r0
    movs r5, r1
    movs r6, r2
    ldr r3, has_shortcuts
    blx r3
    cmp r0, #0
    beq vial
    movs r0, r4
    movs r1, r5
    movs r2, r6
    ldr r3, open_shortcut
    blx r3
    pop {r3-r7, pc}
vial:
    movs r0, r4
    bl get_game_data
    movs r5, r0
    ldr r3, get_bag
    blx r3
    movs r6, r0
    bl vial_count
    cmp r0, #0
    beq vial_done
    cmp r0, #1                  /* The empty vial still occupies one unit. */
    beq no_effect
    movs r7, r0
    movs r0, r6
    ldr r3, migrate_bag
    blx r3

    /* Supply only the fields read by the established Pokévial bag handler.
     * The leading work structure accepts the handler's return mode; the
     * following BagProcessData subset describes a normal use of item 113. */
    sub sp, #0x60
    add r1, sp, #0x10
    str r5, [r1]                /* GameData, used to find the party. */
    str r6, [r1, #0x14]
    movs r0, #0
    str r0, [r1, #0x38]         /* Bag mode. */
    movs r0, #5
    str r0, [r1, #0x44]         /* Item use result. */
    movs r0, #113
    str r0, [r1, #0x48]         /* Item ID. */
    mov r0, sp
    ldr r3, bag_vial
    blx r3
    add sp, #0x60

    movs r0, r6
    bl vial_count
    cmp r0, r7
    bhs no_effect
    ldr r0, sound_used
    b play_result
no_effect:
    ldr r0, sound_blocked
play_result:
    ldr r3, play_sound
    blx r3
vial_done:
    movs r0, #0                 /* This immediate use did not start an app. */
    pop {r3-r7, pc}

get_game_data:
    ldr r3, read_game_data
    bx r3
vial_count:
    movs r1, #113
    ldr r3, get_item_count
    bx r3

.balign 4
has_shortcuts: .word 0x0215aad9
open_shortcut: .word 0x0215aaf9
read_game_data:.word 0x02016ad9
get_bag:       .word 0x02017355
get_item_count:.word 0x0200854d
migrate_bag:   .word 0xdeca4601
bag_vial:      .word 0xdeca4602
play_sound:    .word 0x02006255
sound_used:    .word 0x0646
sound_blocked: .word 0x0647
