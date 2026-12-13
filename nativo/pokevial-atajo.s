.syntax unified
.arch armv5te
.thumb
.text

/* Both paths use the field event queue, after the Bag or Y menu has closed.
 * Shortcut 35 follows Boundless's DexNav (34). Event 6 follows Dowsing (5). */
shortcut:
    cmp r1, #35
    bne original_shortcut
    movs r1, #6
    str r1, [r0, #0x2c]
    movs r0, #1
    bx lr
original_shortcut:
    ldr r3, set_key_item_id
    bx r3

shortcut_permissions:
    cmp r0, #35
    bne original_permissions
    movs r0, #0
    str r0, [r2]
    bx lr
original_permissions:
    ldr r3, get_key_item_action
    bx r3

bag_result:
    ldr r2, [r1, #0x44]
    cmp r2, #5
    bne original_bag_result
    ldr r2, [r1, #0x48]
    cmp r2, #113
    bne original_bag_result
    ldr r2, [r1, #0x38]
    cmp r2, #0
    bne original_bag_result
    ldr r2, [r0, #0x18]
    movs r3, #6
    str r3, [r2, #0x2c]
    movs r0, #3
    bx lr
original_bag_result:
    ldr r3, boundless_bag_result
    bx r3

common_event:
    cmp r0, #6
    bne original_common_event
    movs r0, r1
    ldr r1, vial_script_id
    movs r2, #0
    movs r3, #0x15
    push {r4, lr}
    ldr r4, create_script
    blx r4
    pop {r4, pc}
original_common_event:
    ldr r3, call_common_event
    bx r3

/* Reserved field opcode. Arguments are apply (0/1) and a result variable.
 * Results are 0 = empty, 1 = healthy, 2 = can heal, 3 = healed. Both calls
 * check the actual Bag and party. The first call never spends a charge. */
vial_command:
    push {r3-r7, lr}
    movs r4, r0
    movs r5, r1
    ldr r3, read16
    blx r3
    movs r6, r0
    movs r0, r4
    movs r1, r5
    ldr r3, read_var
    blx r3
    movs r7, r0
    movs r0, r5
    ldr r3, field_game_data
    blx r3
    movs r1, r6
    bl check_vial
    strh r0, [r7]
    movs r0, #0
    pop {r3-r7, pc}

check_vial:
    push {r3-r7, lr}
    sub sp, #8
    movs r4, r0
    str r1, [sp]
    ldr r3, get_bag
    blx r3
    movs r5, r0
    movs r1, #113
    ldr r3, get_raw_count
    blx r3
    cmp r0, #1
    bls empty
    movs r0, r4
    ldr r3, get_party
    blx r3
    movs r6, r0
    ldr r3, get_party_count
    blx r3
    movs r7, r0
    movs r4, #0
    str r4, [sp, #4]
party_loop:
    cmp r4, r7
    bhs checked
    movs r0, r6
    movs r1, r4
    ldr r3, get_party_member
    blx r3
    bl eligible
    cmp r0, #0
    beq next_member
    ldr r0, [sp]
    cmp r0, #0
    beq can_heal
    ldr r0, [sp, #4]
    cmp r0, #0
    bne heal_member
    movs r0, r5
    movs r1, #113
    movs r2, #1
    ldr r3, bag_remove
    mov r12, r3
    movs r3, #0x15
    blx r12
    cmp r0, #0
    beq empty
    movs r0, #3
    str r0, [sp, #4]
heal_member:
    movs r0, r6
    movs r1, r4
    ldr r3, get_party_member
    blx r3
    ldr r3, heal
    blx r3
next_member:
    adds r4, #1
    b party_loop
checked:
    ldr r0, [sp, #4]
    cmp r0, #0
    bne done
    movs r0, #1
    b done
can_heal:
    movs r0, #2
    b done
empty:
    movs r0, #0
done:
    add sp, #8
    pop {r3-r7, pc}

eligible:
    push {r3, r4, r7, lr}
    movs r4, r0
    movs r1, #0xa9
    bl pokemon_param
    cmp r0, #0
    beq ineligible
    movs r0, r4
    movs r1, #0xaa
    bl pokemon_param
    cmp r0, #0
    bne ineligible
    movs r0, r4
    movs r1, #0xa0
    bl pokemon_param
    cmp r0, #0
    beq ineligible
    /* The shared vial helper takes current HP in r0 and the member in r7. */
    movs r7, r4
    ldr r3, needs_heal
    blx r3
    pop {r3, r4, r7, pc}
ineligible:
    movs r0, #0
    pop {r3, r4, r7, pc}

pokemon_param:
    movs r2, #0
    ldr r3, get_pokemon_param
    bx r3

.balignw 4, 0xbf00
set_key_item_id:       .word 0x0215b011
get_key_item_action:   .word 0x0215b1ed
boundless_bag_result:  .word 0x02213619
call_common_event:     .word 0x0215efe5
vial_script_id:        .word 10852
create_script:         .word 0x0215366d
read16:               .word 0x020159e9
read_var:             .word 0x021548e9
field_game_data:      .word 0x02155175
get_bag:              .word 0x02017355
get_raw_count:        .word 0x0200854d
get_party:            .word 0x0201735d
get_party_count:      .word 0x0201fdf9
get_party_member:     .word 0x0201ff09
heal:                 .word 0x02020ec9
get_pokemon_param:    .word 0x0201ccf9
bag_remove:           .word 0x0200842d
needs_heal:           .word 0xdecade01
