.syntax unified
.arch armv5te
.thumb
.text

/* Field load supplies the real GameData and destination zone. Leave the first
 * charge in the Bag once, after the player has a Pokémon. Stack 1 marks a vial
 * that has already been received and currently has no charges. */
first_center:
    push {r3-r5, lr}
    movs r4, r0
    movs r5, r1
    ldr r3, zone_on_load
    blx r3
    adr r1, centers
center_loop:
    ldrh r2, [r1]
    cmp r2, #0
    beq finished
    cmp r5, r2
    beq center
    adds r1, #2
    b center_loop
center:
    movs r0, r4
    ldr r3, get_party
    blx r3
    ldr r3, get_party_size
    blx r3
    cmp r0, #0
    beq finished
    movs r0, r4
    ldr r3, migrate_bag
    blx r3
    movs r5, r0
    movs r1, #113
    ldr r3, count_item
    blx r3
    cmp r0, #0
    bne finished
    movs r0, r5
    movs r1, #113
    movs r2, #2
    ldr r3, add_item
    mov r12, r3
    movs r3, #0x15
    blx r12
finished:
    pop {r3-r5, pc}

/* The Bag's caller keeps the item ID in r4 and the decoded StringBuf in r5.
 * The slash moves by one character between "Cargas" and "Charges". */
.balignw 4, 0xbf00
description:
    push {r3-r7, lr}
    ldr r3, free_message
    blx r3
    cmp r4, #113
    bne description_done
    ldrh r0, [r5, #2]
    cmp r0, #12
    blo description_done
    ldrh r0, [r5, #26]
    cmp r0, #47
    beq counter
    ldrh r0, [r5, #28]
    cmp r0, #47
    bne description_done
    adds r5, #2
counter:
    ldr r0, current_game_data
    ldr r4, [r0]
    cmp r4, #0
    beq description_done
    movs r0, r4
    ldr r3, get_trainer_card
    blx r3
    ldr r3, badge_count
    blx r3
    cmp r0, #8
    bhi description_done
    adds r6, r0, #1
    movs r0, r4
    ldr r3, get_bag
    blx r3
    movs r1, #113
    ldr r3, count_item
    blx r3
    cmp r0, #0
    beq write_counter
    subs r0, #1
    cmp r0, r6
    bls write_counter
    movs r0, r6
write_counter:
    adds r0, #48
    strh r0, [r5, #24]
    adds r6, #48
    strh r6, [r5, #28]
description_done:
    pop {r3-r7, pc}

.balignw 4, 0xbf00
centers:
    .hword 1,8,20,41,65,99,109,115,122,398,407,413,425,435,443,454,460,472,0
.balignw 4, 0xbf00
zone_on_load:   .word 0x0215ef29
get_party:     .word 0x0201735d
get_party_size:.word 0x0201fdf9
migrate_bag:   .word 0xdecade02
count_item:    .word 0x0200854d
add_item:      .word 0x02008269
free_message:  .word 0x020487d5
current_game_data: .word 0x022071dc
get_trainer_card: .word 0x02017975
badge_count: .word 0x0200c9a1
get_bag: .word 0x02017355
