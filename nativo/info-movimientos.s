/* makeMoveInfo157 (1236 bytes)
 * direccion-enlace: 0x022f5600
 * Información de movimientos del menú Lucha (makeMoveInfo157). Los ganchos de ov168
 * 0x021eb206 y 0x021eb4e0 llaman a +0 y +10. Las BL de la lista del instalador se reubican.
 * Dirección de referencia 0x022f5600: solo sirve para comprobar el blob; el instalador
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
    sub sp, #0xc
    ldr r0, dato_1c4
    str r0, [sp, #0x4]
    b L_014

entrada_00a:
    push {r4, r5, r6, r7, lr}
    sub sp, #0xc
    movs r4, r5
    ldr r0, dato_1c8
    str r0, [sp, #0x4]
L_014:
    bl fn_0203defc                       /* el instalador la reubica (tabla *_CALLS) */
    movs r5, r0
    ldr r0, [r4, #0x58]
    cmp r0, #0x2
    beq L_038
    cmp r0, #0x5
    beq L_026
    b L_13c
L_026:
    ldr r0, [sp, #0x4]
    ldr r1, dato_1c8
    cmp r0, r1
    beq L_030
    b L_13c
L_030:
    ldr r0, [r4, #0x70]
    adds r0, #0x1
    beq L_038
    b L_13c
L_038:
    ldr r6, [r4, #0x6c]
    movs r7, #0x1
    lsls r7, r7, #0xa
    tst r6, r7
    beq L_06c
    bl fn_0203df20                       /* el instalador la reubica (tabla *_CALLS) */
    lsrs r0, r0, #0x3
    bhs L_132
    bics r6, r7
    movs r1, #0x0
    ldr r0, dato_1d4
    bl rutina_15e
    ldr r0, dato_1dc
    bl rutina_15e
    ldr r0, dato_1d8
    bl rutina_15e
    str r6, [r4, #0x6c]
    ldr r0, dato_1e0
    ldr r0, [r4, r0]
    bl fn_02048244                       /* el instalador la reubica (tabla *_CALLS) */
    b L_132
L_06c:
    lsrs r0, r5, #0x3
    blo L_13c
    ldr r0, [r4, #0x68]
    lsls r0, r0, #0x17
    lsrs r0, r0, #0x1c
    cmp r0, #0x3
    bhi L_13c
    ldr r1, [r4, #0x58]
    cmp r1, #0x5
    bne L_0aa
    movs r1, r0
    ldr r0, dato_1d0
    ldr r0, [r4, r0]
    cmp r0, #0x1
    bne L_08e
    movs r0, #0xa5
    b L_0b2
L_08e:
    ldr r2, [r4, #0x68]
    lsls r2, r2, #0xb
    lsrs r2, r2, #0x1e
    cmp r2, #0x3
    bhs L_13c
    lsls r2, r2, #0x2
    ldr r0, dato_1cc
    adds r0, r2, r0
    ldr r0, [r4, r0]
    cmp r0, #0x0
    beq L_13c
    bl fn_021bacc0                       /* el instalador la reubica (tabla *_CALLS) */
    b L_0b2
L_0aa:
    lsls r0, r0, #0x1
    ldr r1, dato_1e4
    adds r0, r0, r1
    ldrh r0, [r4, r0]
L_0b2:
    cmp r0, #0x0
    beq L_13c
    str r0, [sp, #0x8]
    ldr r3, dato_1ec
    ldrh r3, [r4, r3]
    movs r0, #0x20
    movs r1, #0xc
    movs r2, #0x20
    bl fn_02046e28                       /* el instalador la reubica (tabla *_CALLS) */
    movs r5, r0
    beq L_132
    movs r1, #0xa
    bl fn_0204713c                       /* el instalador la reubica (tabla *_CALLS) */
    ldr r0, [r5]
    movs r1, #0x2c
    lsls r1, r1, #0x8
    adds r0, r0, r1
    movs r1, #0x0
    movs r2, #0x1
    lsls r2, r2, #0x8
L_0de:
    stm r0!, {r1}
    subs r2, #0x1
    bne L_0de
    movs r2, #0x65
    lsls r2, r2, #0x2
    subs r2, #0x1
    ldr r0, [sp, #0x8]
    movs r1, #0x2
    bl rutina_172
    movs r2, #0x65
    lsls r2, r2, #0x2
    subs r2, #0x2
    ldr r0, [sp, #0x8]
    movs r1, #0x28
    bl rutina_172
    ldr r0, [sp, #0x8]
    bl rutina_1f8
    orrs r6, r7
    ldr r0, dato_1d4
    bl rutina_142
    ldr r0, dato_1dc
    bl rutina_142
    ldr r0, dato_1d8
    bl rutina_142
    str r6, [r4, #0x6c]
    ldr r0, dato_1e0
    ldr r6, [r4, r0]
    ldr r7, [r6, #0xc]
    str r5, [r6, #0xc]
    movs r0, r6
    bl fn_02048244                       /* el instalador la reubica (tabla *_CALLS) */
    str r7, [r6, #0xc]
    movs r0, r5
    bl fn_02046edc                       /* el instalador la reubica (tabla *_CALLS) */
L_132:
    ldr r1, [sp, #0x4]
    add sp, #0xc
    pop {r4, r5, r6, r7}
    pop {r0}
    bx r1
L_13c:
    movs r0, r5
    add sp, #0xc
    pop {r4, r5, r6, r7, pc}
rutina_142:
    push {r5, lr}
    lsls r7, r7, #0x1
    ldr r5, [r4, r0]
    movs r0, r5
    bl fn_0204bfe8                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_15c
    orrs r6, r7
    movs r0, r5
    movs r1, #0x0
    bl fn_0204bfd4                       /* el instalador la reubica (tabla *_CALLS) */
L_15c:
    pop {r5, pc}
rutina_15e:
    push {r5, lr}
    lsls r7, r7, #0x1
    tst r6, r7
    beq L_170
    bics r6, r7
    ldr r0, [r4, r0]
    movs r1, #0x1
    bl fn_0204bfd4                       /* el instalador la reubica (tabla *_CALLS) */
L_170:
    pop {r5, pc}
rutina_172:
    push {r4, r5, r6, r7, lr}
    sub sp, #0xc
    movs r7, r0
    movs r6, r1
    ldr r3, dato_1ec
    ldrh r3, [r4, r3]
    movs r0, #0x0
    movs r1, #0x2
    bl fn_0204875c                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_1be
    str r0, [sp, #0x8]
    movs r1, r7
    bl fn_0204898c                       /* el instalador la reubica (tabla *_CALLS) */
    movs r7, r0
    beq L_1b8
    ldr r0, dato_1e8
    ldr r0, [r4, r0]
    str r0, [sp]
    ldr r0, dato_1f0
    cmp r6, #0x2
    bne L_1a4
    ldr r0, dato_1f4
L_1a4:
    str r0, [sp, #0x4]
    movs r0, r5
    movs r1, #0x4
    movs r2, r6
    movs r3, r7
    bl fn_02021d28                       /* el instalador la reubica (tabla *_CALLS) */
    movs r0, r7
    bl fn_02048564                       /* el instalador la reubica (tabla *_CALLS) */
L_1b8:
    ldr r0, [sp, #0x8]
    bl fn_020487d4                       /* el instalador la reubica (tabla *_CALLS) */
L_1be:
    add sp, #0xc
    pop {r4, r5, r6, r7, pc}
    .short 0xbf00
dato_1c4:
    .word 0x021eb1e7
dato_1c8:
    .word 0x021eb4db
dato_1cc:
    .word 0x00000330
dato_1d0:
    .word 0x00000220
dato_1d4:
    .word 0x0000017c
dato_1d8:
    .word 0x00000218
dato_1dc:
    .word 0x000001f8
dato_1e0:
    .word 0x000002ac
dato_1e4:
    .word 0x000002f0
dato_1e8:
    .word 0x000002a8
dato_1ec:
    .word 0x000002c4
dato_1f0:
    .word 0x0000044a
dato_1f4:
    .word 0x00000c4a
rutina_1f8:
    push {r4, r5, r6, r7, lr}
    sub sp, #0x4
    movs r7, r4
    movs r4, r0
    ldr r1, dato_320
    ldrh r1, [r7, r1]
    movs r0, #0x50
    bl fn_02048530                       /* el instalador la reubica (tabla *_CALLS) */
    movs r6, r0
    beq L_2b0
    adr r0, dato_350
    bl rutina_2ce
    movs r0, r4
    movs r1, #0x0
    bl fn_02021280                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x11
    bls L_222
    movs r0, #0x12
L_222:
    lsls r0, r0, #0x4
    adr r1, dato_3a4
    adds r0, r1, r0
    bl rutina_2ce
    movs r1, #0x97
    movs r2, #0x2
    bl rutina_2b4
    movs r0, r6
    bl fn_02048570                       /* el instalador la reubica (tabla *_CALLS) */
    adr r0, dato_358
    bl rutina_2ce
    movs r0, r4
    movs r1, #0x3
    bl fn_02021280                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    bne L_250
    adr r0, dato_364
    b L_26c
L_250:
    cmp r0, #0x1
    bne L_272
    adr r1, dato_328
    movs r0, #0x0
L_258:
    ldrh r2, [r1, r0]
    cmp r2, #0x0
    beq L_26a
    cmp r2, r4
    beq L_266
    adds r0, #0x2
    b L_258
L_266:
    adr r0, dato_36c
    b L_26c
L_26a:
    adr r0, dato_37c
L_26c:
    bl rutina_2ce
    b L_276
L_272:
    bl rutina_2e4
L_276:
    adr r0, dato_388
    bl rutina_2ce
    movs r0, r4
    bl fn_0202174c                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_28e
    adr r0, dato_398
    bl rutina_2ce
    b L_2a2
L_28e:
    movs r0, r4
    movs r1, #0x4
    bl fn_02021280                       /* el instalador la reubica (tabla *_CALLS) */
    bl rutina_2e4
    movs r0, r6
    movs r1, #0x25
    bl fn_02048734                       /* el instalador la reubica (tabla *_CALLS) */
L_2a2:
    movs r1, #0x4
    movs r2, #0x13
    bl rutina_2b4
    movs r0, r6
    bl fn_02048564                       /* el instalador la reubica (tabla *_CALLS) */
L_2b0:
    add sp, #0x4
    pop {r4, r5, r6, r7, pc}
rutina_2b4:
    push {r4, lr}
    sub sp, #0x8
    ldr r0, dato_31c
    ldr r0, [r7, r0]
    str r0, [sp]
    ldr r0, dato_324
    str r0, [sp, #0x4]
    movs r0, r5
    movs r3, r6
    bl fn_02021d28                       /* el instalador la reubica (tabla *_CALLS) */
    add sp, #0x8
    pop {r4, pc}
rutina_2ce:
    push {r4, lr}
    movs r4, r0
L_2d2:
    ldrb r1, [r4]
    cmp r1, #0x0
    beq L_2e2
    movs r0, r6
    bl fn_02048734                       /* el instalador la reubica (tabla *_CALLS) */
    adds r4, #0x1
    b L_2d2
L_2e2:
    pop {r4, pc}
rutina_2e4:
    push {r4, r5, r7, lr}
    movs r4, r0
    movs r7, #0x64
    movs r5, #0x0
L_2ec:
    movs r1, #0x0
L_2ee:
    cmp r4, r7
    blo L_2f8
    subs r4, r4, r7
    adds r1, #0x1
    b L_2ee
L_2f8:
    orrs r5, r1
    bne L_300
    cmp r7, #0x1
    bne L_308
L_300:
    adds r1, #0x30
    movs r0, r6
    bl fn_02048734                       /* el instalador la reubica (tabla *_CALLS) */
L_308:
    cmp r7, #0x64
    bne L_310
    movs r7, #0xa
    b L_2ec
L_310:
    cmp r7, #0xa
    bne L_318
    movs r7, #0x1
    b L_2ec
L_318:
    pop {r4, r5, r7, pc}
    .short 0xbf00
dato_31c:
    .word 0x000002a8
dato_320:
    .word 0x000002c4
dato_324:
    .word 0x0000044a
dato_328:
    .short 0x000c, 0x0020, 0x0031, 0x0044, 0x0045, 0x0052, 0x005a, 0x0065
    .short 0x0075, 0x0095, 0x00a2, 0x00f3, 0x011b, 0x0149, 0x0170, 0x017e
    .short 0x0203, 0x02cd, 0x036d, 0x0000
dato_350:
    .asciz "Tipo "
    .short 0xbf00
dato_358:
    .asciz "Potencia "
    .short 0xbf00
dato_364:
    .asciz "ninguna"
dato_36c:
    .asciz "seg\372n efecto"
    .byte 0x00
    .short 0x00bf
dato_37c:
    .asciz "variable"
    .byte 0x00
    .short 0x00bf
dato_388:
    .asciz "   Precisi\363n "
    .short 0xbf00
dato_398:
    .asciz "sin tirada"
    .byte 0x00
dato_3a4:
    .asciz "Normal"
    .space 9
    .asciz "Lucha"
    .space 10
    .asciz "Volador"
    .space 8
    .asciz "Veneno"
    .space 9
    .asciz "Tierra"
    .space 9
    .asciz "Roca"
    .space 11
    .asciz "Bicho"
    .space 10
    .asciz "Fantasma"
    .space 7
    .asciz "Acero"
    .space 10
    .asciz "Fuego"
    .space 10
    .asciz "Agua"
    .space 11
    .asciz "Planta"
    .space 9
    .asciz "El\351ctrico"
    .space 6
    .asciz "Ps\355quico"
    .space 7
    .asciz "Hielo"
    .space 10
    .asciz "Drag\363n"
    .space 9
    .asciz "Siniestro"
    .space 6
    .asciz "Hada"
    .byte 0x00
    .short 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x003f, 0x0000, 0x0000
    .short 0x0000, 0x0000, 0x0000, 0x0000, 0x0000
