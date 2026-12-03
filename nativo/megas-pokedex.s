/* Invoked only by the existing caught-entry INFO handler. The caller keeps
 * its PokedexInfo pointer in r5. The JavaScript installer fills the two
 * placeholder addresses when it appends the code to ARM9.
 */
.syntax unified
.arch armv5te
.thumb
.text
.global mega_dex_input
.thumb_func
mega_dex_input:
    push {r3, r4, r5, r6, r7, lr}
    ldr r3, .Loriginal_input
    blx r3
    movs r4, r0
    movs r1, #8
    lsls r1, r1, #8                 /* Y, newly pressed */
    tst r4, r1
    beq .Ldone

    ldr r0, [r5, #8]               /* Species caught */
    cmp r0, #0
    beq .Ldone
    ldrh r0, [r5, #12]              /* Base species */
    ldr r2, .Lcount_length
    cmp r0, r2
    bhs .Ldone
    ldr r2, .Lcounts
    ldrb r2, [r2, r0]
    cmp r2, #0
    beq .Ldone

    adr r7, .Lstate
    ldr r3, [r7]
    cmp r3, r5
    bne .Lreset
    ldrh r3, [r7, #4]
    cmp r3, r0
    beq .Lselect
.Lreset:
    str r5, [r7]
    strh r0, [r7, #4]
    movs r3, #0
    strb r3, [r7, #6]
.Lselect:
    ldrb r3, [r7, #6]
    cmp r3, r2
    blo .Lindex_ready
    movs r3, #0
.Lindex_ready:
    adds r0, r3, #1
    strb r0, [r7, #6]
    ldr r2, .Lfirst_bank
    adds r2, r2, r3

    movs r0, #0
    movs r1, #2
    ldrh r3, [r5]                  /* Heap ID */
    ldr r6, .Lmessage_load
    blx r6
    cmp r0, #0
    beq .Ldone
    movs r7, r0
    movs r6, #0x7c
    lsls r6, r6, #2                /* Entry message handle at 0x1f0 */
    ldr r0, [r5, r6]
    ldr r3, .Lmessage_free
    blx r3
    str r7, [r5, r6]
    movs r0, r5
    ldr r3, .Lprint_entry
    blx r3
    movs r0, r5
    ldr r3, .Lflush_window
    blx r3
.Ldone:
    movs r0, r4
    pop {r3, r4, r5, r6, r7, pc}

.balign 4
.Loriginal_input: .word 0xc0dec001
.Lcounts:         .word 0xc0dec002
.Lcount_length:   .word 1086
.Lfirst_bank:      .word 500
.Lmessage_load:    .word 0x0204875d
.Lmessage_free:    .word 0x020487d5
.Lprint_entry:     .word 0x0219e855
.Lflush_window:    .word 0x0219e34d
.Lstate:           .word 0, 0
