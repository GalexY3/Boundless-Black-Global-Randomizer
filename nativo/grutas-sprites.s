/* Replace the two grotto-only sprite helpers in Boundless 1.0 and 1.0.1.
 * Keep Foongus and Amoonguss disguised. The other models use follower assets,
 * which include species beyond the retail walking Pokémon table. */
.syntax unified
.thumb
.text
grotto_mimic:
    push {r4, lr}
    movs r4, r0
    ldr r3, native_mimic
    blx r3
    cmp r0, #0
    bne mimic_done
    movs r0, r4
    movs r1, #0
    bl sprite_rank
    lsrs r0, r0, #31
mimic_done:
    pop {r4, pc}
.balignw 4, 0xbf00
native_mimic:   .word 0x021c918d

sprite_rank:
    /* Poltchageist has no entry in this version's follower lookup.
     * Use Sinistcha's field sprite while preserving the encounter species. */
    ldr r2, poltchageist
    cmp r0, r2
    bne has_species
    adds r0, #5
has_species:
    ldr r3, follower_rank
    bx r3
poltchageist:   .word 1050
follower_rank: .word 0x0220d311
.space 8

/* Keep the original entry address (0x0221871c). */
grotto_model:
    push {r4, lr}
    movs r4, r1
    movs r0, r1
    movs r1, r3
    bl sprite_rank
    cmp r0, #0
    bge found
    movs r0, r4
    movs r1, #0
    bl sprite_rank
found:
    ldr r1, first_model
    adds r0, r0, r1
    pop {r4, pc}
.balignw 4, 0xbf00
first_model:    .word 0x228e
