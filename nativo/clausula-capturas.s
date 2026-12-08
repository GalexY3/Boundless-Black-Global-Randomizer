/* CLAUSE_CODE (512 bytes)
 * direccion-enlace: 0x02232080
 * Cláusula de capturas Nuzlocke (addCaptureClauses). arm9, cargada en 0x02232080.
 * Los tres ganchos de CLAUSE_HOOKS (overlay de combate) llaman a 0x000, 0x150 y 0x198.
 * El instalador añade la tabla FAMILY_NEXT a partir del byte 512.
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
    push {r0, r1, r2, r3, r4, r5, r6, lr}
    movs r4, r2
    ldr r5, dato_0d0
    movs r0, #0x0
    str r0, [r5]
    str r0, [r5, #0x4]
    str r0, [r5, #0x8]
    ldr r1, [r4]
    cmp r1, #0x0
    bne L_0c4
    movs r2, #0x20
    ldrb r1, [r4, r2]
    cmp r1, #0x0
    bne L_0c4
    adds r2, #0x3
    ldrb r1, [r4, r2]
    cmp r1, #0x0
    bne L_0c4
    movs r2, #0x9c
    ldr r1, [r4, r2]
    lsls r1, r1, #0xf
    bmi L_0c4
    ldr r0, [r4, #0x28]
    cmp r0, #0x0
    beq L_0c4
    ldr r1, [r0, #0x4]
    cmp r1, #0x0
    beq L_0c4
    cmp r1, #0x6
    bhi L_0c4
    ldrh r0, [r4, #0x12]
    bl fn_02018c80
    movs r6, r0
    ldr r0, [r4, #0x70]
    bl fn_02017a0c
    adds r0, #0x4
    lsrs r1, r6, #0x3
    adds r0, r0, r1
    movs r2, #0x7
    ands r6, r2
    movs r2, #0x1
    lsls r2, r6
    str r0, [r5]
    str r2, [r5, #0x4]
    ldrb r1, [r0]
    tst r1, r2
    beq L_066
    movs r1, #0x1
    str r1, [r5, #0x8]
L_066:
    movs r6, #0x0
L_068:
    ldr r0, [r4, #0x28]
    movs r1, r6
    bl fn_0201ff08
    push {r0, r1}
    bl fn_0201cdac
    movs r2, r0
    pop {r0, r1}
    cmp r2, #0x0
    beq L_086
    ldr r1, [r5, #0x8]
    cmp r1, #0x0
    bne L_0c4
    b L_0ac
L_086:
    ldr r1, [r5, #0x8]
    cmp r1, #0x0
    bne L_0ac
    movs r1, #0x5
    movs r2, #0x0
    bl fn_0201ccf8
    movs r1, #0x80
    ldr r1, [r4, r1]
    bl rutina_100
    cmp r0, #0x0
    bne L_0ac
    ldr r0, [r5]
    ldrb r1, [r0]
    ldr r2, [r5, #0x4]
    orrs r1, r2
    strb r1, [r0]
    b L_0c4
L_0ac:
    adds r6, #0x1
    ldr r0, [r4, #0x28]
    ldr r1, [r0, #0x4]
    cmp r6, r1
    blo L_068
    ldr r1, [r5, #0x8]
    cmp r1, #0x0
    beq L_0c4
    movs r0, r4
    lsls r1, r1, #0x10
    bl fn_02017d18
L_0c4:
    pop {r0, r1, r2, r3, r4, r5, r6}
    pop {r3}
    mov lr, r3
    ldr r3, dato_0d4
    bx r3
    .short 0xbf00
dato_0d0:
    .word 0x02232160                     /* = L_0e0 si se carga en 0x02232080 */
dato_0d4:
    .word 0x02199ec1
    .space 40
rutina_100:
    push {r3, r4, r5, r6, r7, lr}
    movs r4, r0
    movs r5, r0
    movs r6, r1
    ldr r7, dato_12c
    ldr r0, dato_130
    cmp r4, r0
    bhi L_128
L_110:
    movs r0, r6
    movs r1, r5
    bl fn_0200d660
    cmp r0, #0x0
    bne L_12a
    lsls r1, r5, #0x1
    ldrh r5, [r7, r1]
    cmp r5, #0x0
    beq L_128
    cmp r5, r4
    bne L_110
L_128:
    movs r0, #0x0
L_12a:
    pop {r3, r4, r5, r6, r7, pc}
dato_12c:
    .word 0x02232280
dato_130:
    .word 0x0000043d
    .space 28

entrada_150:
    ldr r0, [r0]
    movs r1, #0x9c
    ldr r1, [r0, r1]
    lsls r1, r1, #0xf
    bmi L_17c
    ldr r0, [r0]
    cmp r0, #0x0
    bne L_17e
    ldr r1, dato_180
    ldr r1, [r1]
    cmp r1, #0x0
    beq L_17e
    cmp r7, #0x6
    beq L_17c
    ldr r0, [sp, #0x18]
    ldr r0, [r0]
    push {r4, lr}
    bl fn_0201cdac
    movs r1, #0x1
    eors r0, r1
    pop {r4, pc}
L_17c:
    movs r0, #0x1
L_17e:
    bx lr
dato_180:
    .word 0x02232168                     /* = L_0e8 si se carga en 0x02232080 */
    .space 20

entrada_198:
    movs r0, #0x6
    str r0, [r5, #0x14]
    ldr r1, dato_1c8
    ldr r0, [r1]
    cmp r0, #0x0
    beq L_1c6
    ldr r0, [r1, #0x8]
    cmp r0, #0x0
    bne L_1c6
    ldr r0, [sp, #0x18]
    ldr r0, [r0]
    push {r4, lr}
    movs r4, r1
    bl fn_0201cdac
    cmp r0, #0x0
    bne L_1c4
    ldr r0, [r4]
    ldrb r1, [r0]
    ldr r2, [r4, #0x4]
    orrs r1, r2
    strb r1, [r0]
L_1c4:
    pop {r4, pc}
L_1c6:
    bx lr
dato_1c8:
    .word 0x02232160                     /* = L_0e0 si se carga en 0x02232080 */
    .space 52
