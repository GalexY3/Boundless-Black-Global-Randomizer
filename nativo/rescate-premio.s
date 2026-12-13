/* WIPE_AWARD (116 bytes)
 * direccion-enlace: 0x02236000
 * Reglas de rescate Nuzlocke, premio (installWipeRules, placeWipeRoutine). Primer tramo del
 * bloque WIPE (256 bytes). El instalador escribe el byte -4 (huevos sí/no).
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
    push {r2, r4, r5, lr}
    ldr r0, dato_064
    ldr r4, [r0]
    movs r0, r4
    bl fn_02017a0c                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_056
    movs r1, #0x2
    lsls r1, r1, #0x8
    adds r5, r0, r1
    ldr r3, dato_068
    ldr r0, [r5]
    cmp r0, r3
    beq L_024
    str r3, [r5]
    movs r0, #0x0
    str r0, [r5, #0x4]
L_024:
    movs r0, #0x5
    strb r0, [r5, #0x4]
    ldrh r0, [r5, #0x6]
    adds r0, #0x1
    lsrs r1, r0, #0x10
    bne L_032
    strh r0, [r5, #0x6]
L_032:
    ldr r1, dato_070
    cmp r1, #0x0
    beq L_056
    movs r0, r4
    bl fn_02017394                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_056
    ldr r1, dato_06c
    bl fn_02019294                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_056
    ldrh r1, [r0]
    cmp r1, #0x8
    bhs L_056
    adds r1, #0x1
    strh r1, [r0]
L_056:
    pop {r2, r4, r5}
    pop {r1}
    mov lr, r1
    ldrh r1, [r2, #0x4]
    lsls r1, r1, #0x11
    bx lr
    .short 0xbf00
dato_064:
    .word 0x022071dc
dato_068:
    .word 0x31505742
dato_06c:
    .word 0x000041ae
dato_070:
    .word 0x00000000
