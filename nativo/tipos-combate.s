/* makeTypes157 (4888 bytes)
 * direccion-enlace: 0x02236000
 * Tipos junto a las barras de PS mientras se mantiene R (makeTypes157). 4888 bytes de código
 * y datos. El instalador reubica las BL y escribe address+1816 en las palabras 584 y 592.
 * Dirección de referencia 0x02236000: solo sirve para comprobar el blob; el instalador
 * elige la dirección final y reubica las BL marcadas.
 *
 * Desensamblado mecánico del blob publicado (nativo/herramientas/desensamblar.py),
 * comprobado byte a byte con compilar-todo.py. Los nombres entrada_/rutina_/L_/dato_
 * son automáticos; los demás vienen de las tablas *_OFF de los HTML.
 */
.syntax unified
.arch armv5te
.thumb
.text


entrada_000:
    push {r4, r5, r6, r7, lr}
    sub sp, #0x14
    movs r4, r0
    bl fn_0203defc                       /* el instalador la reubica (tabla *_CALLS) */
    ldr r0, dato_238
    ldr r0, [r4, r0]
    lsrs r0, r0, #0x18
    movs r1, #0x3
    tst r0, r1
    bne L_0f0
    ldr r0, dato_23c
    ldrh r0, [r0]
    lsrs r0, r0, #0x8
    movs r1, #0x1
    ands r0, r1
    str r0, [sp]
    movs r7, #0x0
    movs r5, r4
    adds r5, #0x40
L_028:
    ldr r0, [r5]
    cmp r0, #0x0
    beq L_0e8
    ldr r0, [r5, #0x70]
    lsls r1, r0, #0x1c
    bpl L_0e8
    lsls r1, r0, #0x2
    bpl L_0e8
    movs r1, #0x6e
    ldrb r1, [r5, r1]
    str r1, [sp, #0x4]
    ldr r0, [sp]
    cmp r0, #0x0
    beq L_04a
    cmp r1, #0x0
    beq L_0e8
    b L_0d4
L_04a:
    ldr r0, dato_240
    ldr r0, [r0]
    cmp r0, #0x0
    beq L_0e8
    bl fn_021e012c                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_0e8
    movs r6, r0
    ldr r0, [r0, #0x4]
    cmp r0, #0x0
    beq L_0e8
    movs r1, r7
    bl fn_021ceec0                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_0e8
    str r0, [sp, #0x8]
    ldr r1, [r6, #0x8]
    cmp r1, #0x0
    beq L_08e
    ldr r1, [r1, #0x10]
    cmp r1, #0x0
    beq L_08e
    str r1, [sp, #0xc]
    bl fn_021bac40                       /* el instalador la reubica (tabla *_CALLS) */
    movs r1, r0
    ldr r0, [sp, #0xc]
    bl fn_0219d21c                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    bne L_08e
    ldr r0, [sp, #0x8]
L_08e:
    bl fn_021baffc                       /* el instalador la reubica (tabla *_CALLS) */
    movs r2, r0
    lsrs r1, r0, #0x8
    lsls r0, r0, #0x18
    lsrs r0, r0, #0x18
    cmp r0, #0x12
    bhi L_0e8
    cmp r1, #0x12
    bhi L_0e8
    cmp r0, r1
    bhs L_0ac
    movs r3, r0
    movs r0, r1
    movs r1, r3
L_0ac:
    adds r3, r0, #0x1
    muls r0, r3, r0
    lsrs r0, r0, #0x1
    adds r0, r0, r1
    adds r0, #0x1
    ldr r1, [sp, #0x4]
    cmp r0, r1
    beq L_0e8
    cmp r1, #0x0
    bne L_0cc
    push {r0, r2}
    movs r0, r5
    movs r1, r7
    bl rutina_1dc
    pop {r0, r2}
L_0cc:
    movs r3, #0x1
    lsls r3, r3, #0x1f
    orrs r2, r3
    b L_0dc
L_0d4:
    movs r2, #0x3
    lsls r2, r2, #0x1e
    orrs r2, r7
    movs r0, #0x0
L_0dc:
    movs r1, #0x6e
    strb r0, [r5, r1]
    movs r0, r4
    movs r1, r5
    bl fn_021f0ef8                       /* el instalador la reubica (tabla *_CALLS) */
L_0e8:
    adds r5, #0x84
    adds r7, #0x1
    cmp r7, #0x6
    blo L_028
L_0f0:
    add sp, #0x14
    pop {r4, r5, r6, r7, pc}

entrada_0f4:
    cmp r0, #0x0
    bmi L_0fc
    ldr r3, dato_244
    bx r3
L_0fc:
    push {r4, r5, r6, r7, lr}
    sub sp, #0x4
    lsls r1, r0, #0x1
    bmi L_132
    lsls r4, r0, #0x10
    lsrs r4, r4, #0x10
    movs r0, r7
    bl fn_02046ef4                       /* el instalador la reubica (tabla *_CALLS) */
    movs r5, r0
    lsrs r1, r4, #0x8
    lsls r4, r4, #0x18
    lsrs r4, r4, #0x18
    movs r2, #0x0
    cmp r4, r1
    bne L_11e
    movs r2, #0x4
L_11e:
    bl rutina_152
    cmp r4, r1
    beq L_148
    movs r1, r4
    movs r0, r5
    movs r2, #0x8
    bl rutina_152
    b L_148
L_132:
    lsls r4, r0, #0x9
    ldr r5, dato_248
    adds r4, r4, r5
    movs r0, r7
    bl fn_02046ef4                       /* el instalador la reubica (tabla *_CALLS) */
    movs r2, #0x80
L_140:
    ldm r4!, {r1}
    stm r0!, {r1}
    subs r2, #0x1
    bne L_140
L_148:
    add sp, #0x4
    pop {r4, r5, r6, r7}
    pop {r0}
    ldr r0, dato_24c
    bx r0
rutina_152:
    push {r0, r1, r2, lr}
    movs r3, #0x1
    adds r2, #0x1
    bl rutina_16a
    ldr r0, [sp]
    ldr r1, [sp, #0x4]
    ldr r2, [sp, #0x8]
    movs r3, #0x0
    bl rutina_16a
    pop {r0, r1, r2, pc}
rutina_16a:
    push {r0, r1, r2, r3, r4, r5, r6, r7, lr}
    movs r7, r0
    lsls r1, r1, #0x6
    adr r3, dato_258
    adds r6, r1, r3
    movs r5, #0x4
    ldr r3, [sp, #0xc]
    adds r5, r5, r3
L_17a:
    ldrb r1, [r6]
    cmp r1, #0xff
    beq L_1da
    ldr r2, [sp, #0x8]
    movs r3, #0x7
L_184:
    lsrs r1, r1, #0x1
    blo L_1ce
    lsrs r0, r2, #0x3
    lsls r0, r0, #0x8
    movs r4, #0x7
    ands r4, r2
    lsls r4, r4, #0x2
    adds r0, r0, r4
    lsrs r4, r5, #0x3
    lsls r4, r4, #0x5
    adds r0, r0, r4
    movs r4, #0x7
    ands r4, r5
    lsrs r4, r4, #0x1
    adds r0, r0, r4
    adds r0, r0, r7
    str r1, [sp]
    ldr r1, [sp, #0xc]
    cmp r1, #0x0
    beq L_1b0
    movs r1, #0x4
    b L_1b2
L_1b0:
    movs r1, #0x1
L_1b2:
    movs r4, #0x1
    tst r5, r4
    beq L_1be
    lsls r1, r1, #0x4
    movs r4, #0xf
    b L_1c0
L_1be:
    movs r4, #0xf0
L_1c0:
    str r3, [sp, #0x4]
    ldrb r3, [r0]
    ands r3, r4
    orrs r1, r3
    strb r1, [r0]
    ldr r3, [sp, #0x4]
    ldr r1, [sp]
L_1ce:
    adds r2, #0x1
    subs r3, #0x1
    bne L_184
    adds r6, #0x1
    adds r5, #0x1
    b L_17a
L_1da:
    pop {r0, r1, r2, r3, r4, r5, r6, r7, pc}
rutina_1dc:
    push {r4, r5, r6, r7, lr}
    sub sp, #0x24
    movs r4, r0
    lsls r5, r1, #0x9
    ldr r0, dato_250
    adds r5, r5, r0
    ldr r0, [r4]
    mov r1, sp
    bl fn_0204c40c                       /* el instalador la reubica (tabla *_CALLS) */
    ldr r6, [sp, #0x4]
    ldr r0, dato_254
    adds r6, r6, r0
    movs r7, #0x2
L_1f8:
    ldr r0, [r4, #0x44]
    adds r0, #0x1
    lsls r0, r0, #0x5
    movs r2, #0x1
    lsls r2, r2, #0x8
    subs r2, r2, r0
    adds r0, r6, r0
    movs r1, r5
    bl rutina_22c
    movs r0, #0x1
    lsls r0, r0, #0xa
    adds r0, r0, r6
    ldr r2, [r4, #0x44]
    adds r2, #0x1
    lsls r2, r2, #0x5
    bl rutina_22c
    movs r0, #0x1
    lsls r0, r0, #0x8
    adds r5, r5, r0
    adds r6, r6, r0
    subs r7, #0x1
    bne L_1f8
    add sp, #0x24
    pop {r4, r5, r6, r7, pc}
rutina_22c:
    ldm r0!, {r3}
    stm r1!, {r3}
    subs r2, #0x4
    bne rutina_22c
    bx lr
    .short 0xbf00
dato_238:
    .word 0x00000460
dato_23c:
    .word 0x04000130
dato_240:
    .word 0x021f4240
dato_244:
    .word 0x0201ccf9
dato_248:
    .word 0x02239000
dato_24c:
    .word 0x021f0f93
dato_250:
    .word 0x02239000
dato_254:
    .word 0x06400000
dato_258:
    .short 0x087c, 0x2010, 0x007c
    .asciz "8DDD8"
    .short 0x147c, 0x3414, 0x0048, 0x087c, 0x0810, 0x007c, 0x1478, 0x1414
    .short 0x0078
    .asciz "|@@@"
    .asciz "\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377|@@@"
    .asciz "<@@@<"
    .asciz "8DDDD"
    .byte 0x7c
    .short 0x1010, 0x7c10, 0x7800, 0x1414, 0x7814, 0xff00, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0x201c
    .short 0x2040, 0x001c
    .asciz "8DDD8"
    .asciz "|@@@"
    .byte 0x78
    .short 0x1414, 0x7814
    .byte 0x00
    .asciz "|DDD8"
    .asciz "8DDD8"
    .byte 0x7c
    .short 0x1414, 0x4834, 0xff00, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0x201c, 0x2040
    .short 0x001c
    .asciz "|TTD"
    .byte 0x7c
    .short 0x1008, 0x7c20
    .byte 0x00
    .asciz "|TTD"
    .short 0x087c, 0x2010, 0x007c
    .asciz "8DDD8"
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0x0404
    .short 0x047c, 0x0004, 0x7c44, 0x0044
    .asciz "|TTD"
    .byte 0x7c
    .short 0x1414, 0x4834, 0x7c00, 0x1414, 0x4834, 0x7800, 0x1414, 0x7814
    .short 0xff00, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0x147c, 0x3414, 0x0048
    .asciz "8DDD8"
    .asciz "8DDDD"
    .short 0x1478, 0x1414, 0x0078
    .asciz "\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377|TTT("
    .short 0x7c44, 0x0044
    .asciz "8DDDD"
    .short 0x107c, 0x1010, 0x007c
    .asciz "8DDD8"
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0x147c, 0x0414, 0x7800, 0x1414, 0x7814, 0x7c00
    .short 0x1008, 0x7c20, 0x0400, 0x7c04, 0x0404, 0x7800, 0x1414, 0x7814
    .byte 0x00
    .asciz "HTTT$"
    .byte 0x7c
    .short 0x1008, 0x7c08, 0x7800, 0x1414, 0x7814, 0xff00, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0x1478, 0x1414
    .short 0x0078
    .asciz "8DDDD"
    .asciz "|TTD"
    .byte 0x7c
    .short 0x1414, 0x4834
    .byte 0x00
    .asciz "8DDD8"
    .byte 0xff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0x147c, 0x0414
    .byte 0x00
    .asciz "<@@@<"
    .asciz "|TTD"
    .asciz "8DTT4"
    .asciz "8DDD8"
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0x1478, 0x1414, 0x0078
    .asciz "8DTT4"
    .asciz "<@@@<"
    .short 0x1478, 0x1414, 0x0078, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0x147c
    .short 0x1414, 0x0008
    .asciz "|@@@"
    .byte 0x78
    .short 0x1414, 0x7814, 0x7c00, 0x1008, 0x7c20, 0x0400, 0x7c04, 0x0404
    .short 0x7800, 0x1414, 0x7814
    .byte 0x00
    .asciz "\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377|TTD"
    .asciz "|@@@"
    .asciz "|TVE"
    .asciz "8DDDD"
    .byte 0x04
    .short 0x7c04, 0x0404, 0x7c00, 0x1414, 0x4834, 0x4400, 0x447c
    .byte 0x00
    .asciz "8DDDD"
    .asciz "8DDD8"
    .byte 0xff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0x147c
    .short 0x1414, 0x0008
    .asciz "HTTT$"
    .short 0x7e44, 0x0045
    .asciz "8DT$X"
    .asciz "<@@@<"
    .short 0x7c44, 0x0044
    .asciz "8DDDD"
    .asciz "8DDD8"
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0x107c, 0x1010, 0x007c, 0x7c44, 0x0044
    .asciz "|TTD"
    .asciz "|@@@"
    .asciz "8DDD8"
    .asciz "\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377|DDD8"
    .short 0x147c, 0x3414, 0x0048, 0x1478, 0x1414, 0x0078
    .asciz "8DTT4"
    .asciz "8DFE8"
    .short 0x087c, 0x2010, 0x007c
    .asciz "\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377HTTT$"
    .short 0x7c44, 0x0044, 0x087c, 0x2010, 0x007c, 0x7c44, 0x0044
    .asciz "|TTD"
    .asciz "HTTT$"
    .byte 0x04
    .short 0x7c04, 0x0404, 0x7c00, 0x1414, 0x4834
    .byte 0x00
    .asciz "8DDD8"
    .byte 0xff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0x107c
    .short 0x1010, 0x007c, 0x1478, 0x1414, 0x0078
    .asciz "|DDD8"
    .short 0x1478, 0x1414, 0x0078, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff
    .short 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0xffff, 0x0408
    .short 0x1454, 0x0008
    .asciz "\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377\377"
    .space 3071
