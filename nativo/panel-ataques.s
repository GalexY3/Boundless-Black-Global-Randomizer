.syntax unified
.arch armv5te
.thumb
.text
.global move_panel_frame
.global move_panel_stats

/* Offsets are relative to the installed Fight move-detail routine. */
.org 0x1f8
move_panel_frame:
    push {r4, lr}
    ldr r4, [r0]                   /* Tile pixels, 32 bytes per 8x8 tile. */
    ldr r2, .Lgreen
    movs r1, #3
    lsls r1, r1, #10               /* 256 x 96 / 8 pixels per word. */
    movs r0, r4
.Lfill:
    stmia r0!, {r2}
    subs r1, #1
    bne .Lfill

    ldr r2, .Lbronze
    movs r1, #0
    bl .Lrule
    movs r1, #16
    bl .Lrule
    movs r1, #35
    bl .Lrule
    movs r1, #87
    bl .Lrule

    adds r0, r4, #4                /* Six tiles of gold under the top edge. */
    movs r1, #6
    ldr r2, .Lgold
.Laccent:
    str r2, [r0]
    adds r0, #32
    subs r1, #1
    bne .Laccent

    pop {r4, pc}

/* Write one scanline into each tile of a row. r4 = pixels, r1 = y. */
.Lrule:
    lsrs r0, r1, #3
    lsls r0, r0, #10
    movs r3, #7
    ands r3, r1
    lsls r3, r3, #2
    adds r0, r0, r3
    adds r0, r0, r4
    movs r3, #32
.Lrule_loop:
    str r2, [r0]
    adds r0, #32
    subs r3, #1
    bne .Lrule_loop
    bx lr

.p2align 2
.Lgreen: .word 0xaaaaaaaa
.Lbronze: .word 0x44444444
.Lgold: .word 0x33333333

move_panel_stats:
    push {r4, r5, r6, r7, lr}
    sub sp, #4
    movs r7, r4                    /* Fight context expected by the renderer. */
    movs r4, r0                    /* Move ID. r5 is the existing bitmap. */
    ldr r1, .Lheap_offset
    ldrh r1, [r7, r1]
    movs r0, #80
    bl .Lnew_string
    movs r6, r0
    bne .Lgot_string
    b .Ldone

.Lgot_string:
    movs r0, r4
    movs r1, #0                    /* Move data: type. */
    bl .Lmove_param
    cmp r0, #17
    bls .Lvalid_type
    movs r0, #18
.Lvalid_type:
    adr r1, .Ltype_names
    ldrb r0, [r1, r0]
    adds r0, r0, r1
    bl .Lappend
    movs r0, r4
    movs r1, #2                    /* Move data: category. */
    bl .Lmove_param
    cmp r0, #2
    bhi .Lprint_type
    lsls r0, r0, #4
    adr r1, .Lcategories
    adds r0, r0, r1
    bl .Lappend
    b .Lprint_type

/* Native helper code and the effect-power list live in this gap. */
.org 0x2b4
.Lprint:
.org 0x2ce
.Lappend:
.org 0x2e4
.Ldecimal:
.org 0x350
.Lprint_type:
    movs r1, #4
    bl .Lprint_stat

    movs r0, r6
    bl .Lclear
    adr r0, .Lpower
    bl .Lappend
    movs r0, r4
    movs r1, #3                    /* Move data: base power. */
    bl .Lmove_param
    cmp r0, #0
    bne .Lcheck_variable
    adr r0, .Lnone
    b .Lpower_text
.Lcheck_variable:
    cmp r0, #1
    bne .Lpower_number
    ldr r1, .Leffect_moves
.Leffect_loop:
    ldrh r0, [r1]
    cmp r0, #0
    beq .Lvariable
    cmp r0, r4
    beq .Lpower_effect
    adds r1, #2
    b .Leffect_loop
.Lvariable:
    adr r0, .Lvaries
    b .Lpower_text
.Lpower_effect:
    adr r0, .Lby_effect
.Lpower_text:
    bl .Lappend
    b .Lprint_power
.Lpower_number:
    bl .Ldecimal
.Lprint_power:
    movs r1, #108
    bl .Lprint_stat

    movs r0, r6
    bl .Lclear
    adr r0, .Laccuracy
    bl .Lappend
    movs r0, r4
    bl .Lno_accuracy_check
    cmp r0, #0
    beq .Laccuracy_number
    adr r0, .Lno_roll
    bl .Lappend
    b .Lprint_accuracy
.Laccuracy_number:
    movs r0, r4
    movs r1, #4                    /* Move data: accuracy. */
    bl .Lmove_param
    bl .Ldecimal
    movs r0, r6
    movs r1, #37                   /* '%' */
    bl .Lglyph
.Lprint_accuracy:
    movs r1, #191
    bl .Lprint_stat
    movs r0, r6
    bl .Lfree
.Ldone:
    add sp, #4
    pop {r4, r5, r6, r7, pc}

.Lprint_stat:
    movs r2, #19
    b .Lprint

.p2align 2
/* Patched from the original routine's heap-field offset and move list. */
.Lheap_offset: .word 0xc0dec001
.Leffect_moves: .word 0xc0dec002
.Lcategories:
    .asciz " / Status"
    .space 6
    .asciz " / Physical"
    .space 4
    .asciz " / Special"
    .space 5
.Lpower: .asciz "Pwr. "
.p2align 2
.Lnone: .asciz "none"
.p2align 2
.Lvaries: .asciz "variable"
.p2align 2
.Lby_effect: .asciz "by effect"
.p2align 2
.Laccuracy: .asciz "Acc. "
.p2align 2
.Lno_roll: .asciz "no roll"
.p2align 2

/* Filled by the installer with 19 relative offsets and their ASCII strings. */
.Ltype_names:
.org 0x4e0
/* The installer stores its revision word here, just before the Battle tag. */
.org 0x500
/* Calls to these stubs are relocated to the existing game routines. */
.Lnew_string: nop
.Lclear: nop
.Lfree: nop
.Lglyph: nop
.Lmove_param: nop
.Lno_accuracy_check: nop
