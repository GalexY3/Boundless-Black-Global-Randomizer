/* TRAINER_CODE (272 bytes)
 * direccion-enlace: 0x02235000
 * Sorteo de equipos de entrenadores (trainerCode). Dirección dinámica; el gancho está en
 * 0x02030934. Las BL de TRAINER_CALLS las reubica el instalador; patchTrainerMegaBranch y
 * patchTrainerAuraBranch reescriben además otras llamadas si están las megas o las reglas.
 * Dirección de referencia 0x02235000: solo sirve para comprobar el blob; el instalador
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

inicio:

entrada_000:
    ldr r1, [sp, #0x68]
    push {r3, r4, r5, r6, r7, lr}
    sub sp, #0x18
    movs r4, r0
    movs r5, r1
    movs r6, r1
    adr r7, dato_110
    ldrb r0, [r4, #0x3]
    cmp r0, #0x0
    beq L_100
    cmp r0, #0x6
    bhi L_100
    str r0, [sp]
    ldrb r1, [r4]
    cmp r1, #0x3
    bhi L_100
    movs r0, #0x2
    ands r0, r1
    adds r0, #0x8
    movs r2, #0x1
    tst r1, r2
    beq L_02e
    adds r0, #0x8
L_02e:
    str r0, [sp, #0x4]
    str r0, [sp, #0x8]
    ldrb r2, [r7]
    movs r3, #0x8
    tst r2, r3
    beq L_04a
    movs r2, r5
    ldrb r3, [r4, #0x3]
L_03e:
    ldrh r1, [r2, #0x6]
    cmp r1, #0x0
    bne L_100
    adds r2, r2, r0
    subs r3, #0x1
    bne L_03e
L_04a:
    ldr r0, dato_10c
    ldr r0, [r0]
    cmp r0, #0x0
    beq L_100
    bl fn_02017974                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_100
    bl fn_0200c9a0                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x7
    bls L_064
    movs r0, #0x7
L_064:
    str r0, [sp, #0xc]
    ldrb r0, [r7]
    movs r1, #0x5
    ands r0, r1
    cmp r0, #0x5
    bne L_082
    ldrb r0, [r4]
    movs r1, #0x1
    tst r0, r1
    beq L_082
    bics r0, r1
    strb r0, [r4]
    ldr r0, [sp, #0x8]
    subs r0, #0x8
    str r0, [sp, #0x8]
L_082:
    movs r0, #0x0
    ldr r3, [sp, #0x8]
L_086:
    ldrh r1, [r5, r0]
    strh r1, [r6, r0]
    adds r0, #0x2
    cmp r0, r3
    blo L_086
    ldrb r0, [r7]
    movs r1, #0x1
    tst r0, r1
    beq L_0ba
    ldr r0, [sp, #0xc]
    lsls r0, r0, #0x2
    adds r0, r0, r7
    ldrh r1, [r0, #0x4]
    str r1, [sp, #0x10]
    ldrh r0, [r0, #0x6]
    bl fn_02005748                       /* el instalador la reubica (tabla *_CALLS) */
    ldr r1, [sp, #0x10]
    adds r0, r0, r1
    lsls r0, r0, #0x1
    movs r1, r7
    adds r1, #0x60
    ldrh r0, [r1, r0]
    strh r0, [r6, #0x4]
    movs r0, #0x0
    strh r0, [r6, #0x6]
L_0ba:
    movs r1, #0x2
    ldrb r0, [r7]
    tst r0, r1
    beq L_0f0
    ldrb r0, [r4]
    tst r0, r1
    beq L_0f0
    ldrh r0, [r6, #0x8]
    cmp r0, #0x0
    beq L_0f0
    ldr r0, [sp, #0xc]
    cmp r0, #0x2
    blo L_0dc
    cmp r0, #0x5
    blo L_0e0
    ldrb r0, [r7, #0x3]
    b L_0e2
L_0dc:
    ldrb r0, [r7, #0x1]
    b L_0e2
L_0e0:
    ldrb r0, [r7, #0x2]
L_0e2:
    bl fn_02005748                       /* el instalador la reubica (tabla *_CALLS) */
    lsls r0, r0, #0x1
    movs r1, r7
    adds r1, #0x24
    ldrh r0, [r1, r0]
    strh r0, [r6, #0x8]
L_0f0:
    ldr r0, [sp, #0x4]
    adds r5, r5, r0
    ldr r0, [sp, #0x8]
    adds r6, r6, r0
    ldr r0, [sp]
    subs r0, #0x1
    str r0, [sp]
    bne L_082
L_100:
    movs r0, r4
    bl fn_0221a09c                       /* el instalador la reubica (tabla *_CALLS) */
    add sp, #0x18
    pop {r3, r4, r5, r6, r7, pc}
    .short 0xbf00
dato_10c:
    .word 0x022071dc
    .set dato_110, inicio + 0x110          /* fuera del blob o dentro de otro elemento */
