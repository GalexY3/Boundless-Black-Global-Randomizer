/* VIAL_CODE (420 bytes)
 * direccion-enlace: 0x02234ffc
 * Pokévial (expeditionEdition). Dirección dinámica con la marca VIL1. Las BL de VIAL_CALLS
 * las reubica el instalador.
 * Dirección de referencia 0x02234ffc: solo sirve para comprobar el blob; el instalador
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


dex:
    cmp r1, #0x2
    bne L_020
    ldr r4, entry_bank
    cmp r2, r4
    bne L_020
    ldr r4, dato_16c
    ldrh r4, [r4]
    movs r5, #0x4
    tst r4, r5
    beq L_020
    lsrs r4, r4, #0x8
    movs r5, #0x3
    ands r4, r5
    eors r4, r5
    ldr r2, dato_168
    adds r2, r2, r4
L_020:
    str r2, [sp, #0x4]
    movs r5, r3
    bx lr
    .short 0xbf00

refill:
    push {r4, r5, r6, lr}
    bl fn_02020f0c                       /* el instalador la reubica (tabla *_CALLS) */
    ldr r0, dato_170
    ldr r4, [r0]
    cmp r4, #0x0
    beq L_080
    movs r0, r4
    bl fn_020171f4                       /* el instalador la reubica (tabla *_CALLS) */
    bl fn_02017544                       /* el instalador la reubica (tabla *_CALLS) */
    adr r1, dato_17c
L_042:
    ldrh r2, [r1]
    cmp r2, #0x0
    beq L_080
    cmp r0, r2
    beq L_050
    adds r1, #0x2
    b L_042
L_050:
    movs r0, r4
    bl fn_02017974                       /* el instalador la reubica (tabla *_CALLS) */
    bl fn_0200c9a0                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x8
    bhi L_080
    adds r5, r0, #0x1
    movs r0, r4
    bl fn_02017354                       /* el instalador la reubica (tabla *_CALLS) */
    movs r4, r0
    movs r1, #0x71
    movs r2, #0x4
    bl fn_02008538                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, r5
    bhs L_080
    subs r2, r5, r0
    movs r0, r4
    movs r1, #0x71
    movs r3, #0x4
    bl fn_02008268                       /* el instalador la reubica (tabla *_CALLS) */
L_080:
    pop {r4, r5, r6, pc}
    .short 0xbf00

bag:
    ldr r2, [r1, #0x44]
    cmp r2, #0x5
    bne L_10e
    ldr r2, [r1, #0x48]
    cmp r2, #0x71
    bne L_10e
    ldr r2, [r1, #0x38]
    cmp r2, #0x0
    bne L_10e
    push {r3, r4, r5, r6, r7, lr}
    movs r4, r0
    ldr r5, [r1, #0x14]
    ldr r0, [r1]
    bl fn_0201735c                       /* el instalador la reubica (tabla *_CALLS) */
    movs r7, r0
    ldr r6, [r0, #0x4]
    cmp r6, #0x6
    bhi L_106
    adds r7, #0x8
    movs r0, #0x0
    str r0, [sp]
L_0b0:
    cmp r6, #0x0
    beq L_106
    ldrh r0, [r7, #0x4]
    lsls r0, r0, #0x10
    bmi L_100
    movs r1, #0xa9
    bl read_param
    cmp r0, #0x0
    beq L_100
    movs r1, #0xaa
    bl read_param
    cmp r0, #0x0
    bne L_100
    movs r1, #0xa0
    bl read_param
    cmp r0, #0x0
    beq L_100
    bl needs_heal
    cmp r0, #0x0
    beq L_100
    ldr r0, [sp]
    cmp r0, #0x0
    bne L_0fa
    movs r0, r5
    movs r1, #0x71
    movs r2, #0x1
    movs r3, #0x4
    bl fn_0200842c                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_106
    movs r0, #0x1
    str r0, [sp]
L_0fa:
    movs r0, r7
    bl fn_02020ec8                       /* el instalador la reubica (tabla *_CALLS) */
L_100:
    adds r7, #0xdc
    subs r6, #0x1
    b L_0b0
L_106:
    movs r0, #0x2
    str r0, [r4, #0xc]
    movs r0, #0x4
    pop {r3, r4, r5, r6, r7, pc}
L_10e:
    ldr r2, dato_174
    bx r2

read_param:
    movs r0, r7
    movs r2, #0x0
    ldr r3, dato_178
    bx r3

needs_heal:
    push {r4, r5, r6, lr}
    movs r4, r0
    movs r1, #0xa1
    bl read_param
    cmp r0, r4
    bne L_160
    movs r1, #0x9d
    bl read_param
    cmp r0, #0x0
    bne L_160
    movs r5, #0x0
L_134:
    movs r1, #0x36
    adds r1, r1, r5
    bl read_param
    cmp r0, #0x0
    beq L_156
    movs r1, #0x3a
    adds r1, r1, r5
    bl read_param
    movs r4, r0
    movs r1, #0x42
    adds r1, r1, r5
    bl read_param
    cmp r0, r4
    bne L_160
L_156:
    adds r5, #0x1
    cmp r5, #0x4
    blo L_134
    movs r0, #0x0
    pop {r4, r5, r6, pc}
L_160:
    movs r0, #0x1
    pop {r4, r5, r6, pc}

entry_bank:
    .word 0x000001ba
dato_168:
    .word 0x000001f0
dato_16c:
    .word 0x04000130
dato_170:
    .word 0x022071dc
dato_174:
    .word 0x02213619
dato_178:
    .word 0x0201ccf9
dato_17c:
    .short 0x0001, 0x0008, 0x0014, 0x0029, 0x0041, 0x0063, 0x006d, 0x0073
    .short 0x007a, 0x018e, 0x0197, 0x019d, 0x01a9, 0x01b3, 0x01bb, 0x01c6
    .short 0x01cc, 0x01d8, 0x0000, 0xbf00
