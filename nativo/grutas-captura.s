.syntax unified
.thumb
.text

/* Routines for the twenty grottoes, all of which use zone 518. */
read_level:
    push {r3, r4, r5, lr}
    movs r5, r1
    ldr r2, [r0, #32]
    ldrh r4, [r2]
    ldr r3, static_read
    blx r3
    ldr r3, level_var
    cmp r4, r3
    bne read_done
    movs r4, r0
    movs r0, r5
    ldr r3, env_game
    blx r3
    movs r5, r0
    ldr r3, player_field
    blx r3
    ldr r3, get_zone
    blx r3
    ldr r3, grotto_zone
    cmp r0, r3
    bne level_only
    movs r0, r5
    bl capture_index
    cmp r0, #20
    bhs level_only
    ldr r2, stamp_base
    adds r0, r0, r2
    ldr r3, static_pending
    str r0, [r3]
level_only:
    movs r0, r4
read_done:
    pop {r3, r4, r5, pc}

.balignw 4, 0xbf00
hud_place:
    /* r4 is GameData, r7 is the zone. r6 must retain Zone_GetPlace. */
    ldr r6, get_place
    ldr r3, grotto_zone
    cmp r0, r3
    bne native_place
    push {r3, lr}
    movs r0, r4
    bl capture_index
    cmp r0, #20
    bhs invalid_place
    ldr r3, save_first
    adds r0, r0, r3
    pop {r3, pc}
invalid_place:
    movs r0, r7
    pop {r3}
    pop {r1}
    mov lr, r1
native_place:
    bx r6

.balignw 4, 0xbf00
hud_encounter:
    ldr r3, grotto_zone
    cmp r7, r3
    bne native_encounter
    movs r0, #0
    bx lr
native_encounter:
    movs r0, r7
    adds r6, #0x90
    bx r6

.balignw 4, 0xbf00
hud_rescue:
    ldr r2, [sp, #0x30]
    ldr r3, save_first
    cmp r2, r3
    blo native_rescue
    movs r0, #0
    bx lr
native_rescue:
    ldr r3, wipe_record
    bx r3

capture_index:
    push {r3, lr}
    ldr r3, save_control
    blx r3
    ldr r3, misc_block
    blx r3
    ldr r3, hollow_number
    blx r3
    pop {r3, pc}

.balignw 4, 0xbf00
static_read:    .word 0xcafe1001
static_pending: .word 0xcafe1002
wipe_record:    .word 0xcafe1003
level_var:      .word 0x8020
env_game:       .word 0x02155175
player_field:   .word 0x020171f5
get_zone:       .word 0x02017545
grotto_zone:    .word 518
/* Existing static stamp 0x3400 represents bit 832. */
stamp_base:     .word 0x34ac
save_first:     .word 1004
get_place:      .word 0x02018c81
save_control:   .word 0x02017935
misc_block:     .word 0x0200f6f5
hollow_number:  .word 0x0200f8e5

/* The Holomisor keeps the real place for its heading. Resolve the saved
 * grotto key only when testing capture bits, after it has loaded those bits. */
radar_encounter:
    ldr r0, [sp, #0x3c]
    ldr r3, radar_grotto
    cmp r0, r3
    bne radar_native_encounter
    movs r0, #0
    bx lr
radar_native_encounter:
    adds r6, #0x90
    bx r6

.balignw 4, 0xbf00
radar_rescue:
    ldr r2, [sp, #0x3c]
    ldr r3, radar_grotto
    cmp r2, r3
    bne radar_native_rescue
    movs r0, #0
    bx lr
radar_native_rescue:
    ldr r3, radar_wipe
    bx r3

.balignw 4, 0xbf00
radar_capture:
    ldr r3, [sp, #0x3c]
    ldr r2, radar_grotto
    cmp r3, r2
    bne radar_native_key
    push {r0, r1, r4, lr}
    ldr r0, radar_game
    ldr r0, [r0]
    bl capture_index
    ldr r3, radar_first
    adds r3, r3, r0
    cmp r0, #20
    blo radar_restore
    ldr r3, [sp, #0x34]
radar_restore:
    pop {r0, r1, r4}
    ands r1, r3
    pop {pc}
radar_native_key:
    ldr r3, [sp, #0x24]
    ands r1, r3
    bx lr

.balignw 4, 0xbf00
radar_grotto: .word 518
radar_wipe:   .word 0xcafe1004
radar_first:  .word 1004
radar_game:   .word 0x021a11a8
