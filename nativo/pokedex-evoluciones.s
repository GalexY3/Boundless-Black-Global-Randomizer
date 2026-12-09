/* Helpers for the shared Pokédex INFO selector. The extension stores them
 * after its packed page counts, at a word-aligned address. */
.syntax unified
.arch armv5te
.thumb
.text
.global dex_evolution_chord
.global dex_evolution_count

.thumb_func
dex_evolution_chord:
    movs r1, #4                     /* SELECT, newly pressed */
    tst r4, r1
    beq .Lno_chord
    push {r3, lr}
    ldr r3, .Lheld_keys
    blx r3
    pop {r2, r3}
    mov lr, r3
    movs r1, #2
    lsls r1, r1, #8                 /* L, held now */
    tst r0, r1
    beq .Lno_chord
    adds r1, #4
    bics r4, r1                    /* Consume L and SELECT for this chord */
    movs r0, #1
    bx lr
.Lno_chord:
    movs r0, #0
    bx lr

.thumb_func
dex_evolution_count:
    /* r0 = species, r2 = packed counts. Follow the same form-name chain
     * as PokedexInfo_PrintEntry and fall back to the base species. */
    ldrh r1, [r5, #14]
    cmp r1, #0
    beq .Lcount
    movs r3, #0xac
    lsls r3, r3, #2
    ldr r3, [r5, r3]               /* formNameTable at 0x2b0 */
    movs r6, r0
.Lform:
    lsls r7, r6, #1
    ldrh r6, [r3, r7]
    cmp r6, #0
    beq .Lcount
    subs r1, #1
    bne .Lform
    movs r0, r6
.Lcount:
    ldr r3, .Lentry_count
    cmp r0, r3
    bhs .Lno_count
    lsls r3, r0, #31
    lsrs r3, r3, #29               /* (index % 2) * 4 */
    lsrs r0, r0, #1
    ldrb r2, [r2, r0]
    lsrs r2, r3
    lsls r2, r2, #28
    lsrs r2, r2, #28
    bx lr
.Lno_count:
    movs r2, #0
    bx lr

.balign 4
.Lheld_keys:   .word 0x0203df21
.Lentry_count: .word 1271
