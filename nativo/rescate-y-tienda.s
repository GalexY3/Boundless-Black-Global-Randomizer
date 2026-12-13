/* RECOVERY_CODE (280 bytes)
 * direccion-enlace: 0x02235000
 * Rescate del equipo y del PC y precios del mostrador (installRecoveryCode).
 * Dirección dinámica. Las BL de RECOVERY_CALLS las reubica recoveryPayload().
 * CLERK_PRICE_OFFSET (228) es la entrada de precios; precios-mostrador.s la sustituye.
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


entrada_000:
    push {r3, r4, r5, r6, r7, lr}
    sub sp, #0x10
    movs r4, r0
    ldr r0, dato_0dc
    ldr r5, [r0]
    cmp r5, #0x0
    beq L_0aa
    ldr r0, dato_0e0
    ldr r0, [r5, r0]
    cmp r0, r4
    bne L_0aa
    movs r0, r5
    bl fn_0223224c                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    ble L_0aa
    ldr r7, [r4, #0x4]
    cmp r7, #0x6
    bhi L_0aa
    movs r0, #0x0
    str r0, [sp]
    str r0, [sp, #0x4]
    movs r6, r4
    adds r6, #0x8
L_030:
    cmp r7, #0x0
    beq L_054
    movs r0, r6
    bl rutina_0b4
    cmp r0, #0x0
    beq L_04e
    ldrh r0, [r6, #0x4]
    lsls r0, r0, #0x10
    bmi L_046
    b L_0aa
L_046:
    ldr r0, [sp]
    cmp r0, #0x0
    bne L_04e
    str r6, [sp]
L_04e:
    adds r6, #0xdc
    subs r7, #0x1
    b L_030
L_054:
    movs r0, r5
    bl fn_02017364                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_0aa
    str r0, [sp, #0x8]
    movs r5, #0x0
L_062:
    ldr r0, [sp, #0x8]
    movs r1, r5
    bl fn_02007e14                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_0aa
    movs r6, r0
    movs r7, #0x1e
L_072:
    movs r0, r6
    bl rutina_0b4
    cmp r0, #0x0
    beq L_08a
    ldrh r0, [r6, #0x4]
    lsls r0, r0, #0x10
    bpl L_0aa
    ldr r0, [sp, #0x4]
    cmp r0, #0x0
    bne L_08a
    str r6, [sp, #0x4]
L_08a:
    adds r6, #0x88
    subs r7, #0x1
    bne L_072
    adds r5, #0x1
    cmp r5, #0x28
    blo L_062
    ldr r2, [sp]
    cmp r2, #0x0
    bne L_0a2
    ldr r2, [sp, #0x4]
    cmp r2, #0x0
    beq L_0aa
L_0a2:
    ldrh r1, [r2, #0x4]
    lsls r1, r1, #0x11
    lsrs r1, r1, #0x11
    strh r1, [r2, #0x4]
L_0aa:
    movs r0, r4
    bl fn_0201fdf8                       /* el instalador la reubica (tabla *_CALLS) */
    add sp, #0x10
    pop {r3, r4, r5, r6, r7, pc}
rutina_0b4:
    push {r4, lr}
    movs r4, r0
    movs r1, #0xa9
    movs r2, #0x0
    bl fn_0201cd88                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_0d6
    movs r0, r4
    movs r1, #0xaa
    movs r2, #0x0
    bl fn_0201cd88                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    bne L_0d6
    movs r0, #0x1
    pop {r4, pc}
L_0d6:
    movs r0, #0x0
    pop {r4, pc}
    .short 0xbf00
dato_0dc:
    .word 0x022071dc
dato_0e0:
    .word 0x00000194

precio_mostrador:
    ldr r1, dato_108
    ldr r1, [r1]
    cmp r1, #0x1b
    bne L_104
    cmp r6, #0x32
    bne L_0f4
    movs r0, #0x1
    bx lr
L_0f4:
    ldr r1, dato_10c
    cmp r6, r1
    beq L_100
    adds r1, #0x1
    cmp r6, r1
    bne L_104
L_100:
    ldr r0, dato_110
    bx lr
L_104:
    ldr r3, dato_114
    bx r3
dato_108:
    .word 0x0221843c
dato_10c:
    .word 0x00000302
dato_110:
    .word 0x00003a98
dato_114:
    .word 0x020136c1
