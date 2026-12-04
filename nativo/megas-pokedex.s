/* INFO entry selector. The caller keeps its PokedexInfo pointer in r5.
 * The message header identifies the open Mega page, even if the screen was
 * reopened or another INFO shortcut replaced its message handle. Y previews
 * a Mega while held; SELECT cycles through the available forms.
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
    ldr r0, [r5, #8]                /* Species caught */
    cmp r0, #0
    beq .Ldone
    ldrh r0, [r5, #12]
    ldr r2, .Lcount_length
    cmp r0, r2
    bhs .Ldone
    ldr r2, .Lcounts
    ldrb r7, [r2, r0]
    cmp r7, #0
    beq .Ldone

    movs r6, #0x7c
    lsls r6, r6, #2                 /* Entry message handle at 0x1f0 */
    ldr r0, [r5, r6]
    cmp r0, #0
    beq .Ldone
    ldr r3, .Lheld_keys
    blx r3
    movs r1, #8
    lsls r1, r1, #8                 /* Y, held */
    tst r0, r1
    ldr r0, [r5, r6]
    ldr r0, [r0]                    /* MessageFileHeader */
    ldr r3, [r0, #8]                /* Reserved field tags Mega banks 500..502. */
    ldr r1, .Lmarker
    beq .Lreleased
    subs r3, r3, r1
    cmp r3, r7
    bhs .Lfirst
    movs r1, #4                     /* SELECT, newly pressed */
    tst r4, r1
    beq .Ldone
    bics r4, r1                     /* Consume SELECT while showing a Mega. */
    adds r3, #1
    cmp r3, r7
    blo .Lmega
.Lfirst:
    movs r1, #4
    bics r4, r1
    movs r3, #0
.Lmega:
    ldr r2, .Lfirst_bank
    adds r2, r2, r3
    b .Lload
.Lreleased:
    subs r3, r3, r1
    cmp r3, r7
    bhs .Ldone
    ldr r2, .Lbase_bank

.Lload:
    movs r0, #0
    movs r1, #2
    ldrh r3, [r5]                   /* Heap ID */
    ldr r7, .Lmessage_load
    blx r7
    cmp r0, #0
    beq .Ldone
    movs r7, r0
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
.Lheld_keys:      .word 0x0203df21
.Lmarker:         .word 0x3141474d
.Lbase_bank:      .word 496
.Lfirst_bank:     .word 500
.Lmessage_load:   .word 0x0204875d
.Lmessage_free:   .word 0x020487d5
.Lprint_entry:    .word 0x0219e855
.Lflush_window:   .word 0x0219e34d
