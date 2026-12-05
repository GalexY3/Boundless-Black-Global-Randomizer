/* POCKET154_HEX (224 bytes)
 * direccion-enlace: 0x02235000
 * Bolsillo del Pokévial (installPocket154). Pila 1 = vial vacío; cantidades 2-10 = 1-9 cargas.
 * Las BL de POCKET154_CALLS las reubica el instalador.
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


migrate:
    push {r4, r5, r6, r7, lr}
    sub sp, #0x4
    bl fn_02017354                       /* el instalador la reubica (tabla *_CALLS) */
    movs r4, r0
    movs r5, #0x0
L_00c:
    movs r0, r4
    movs r1, r5
    movs r2, #0x71
    bl fn_02008798                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_060
    movs r6, r0
    ldrh r7, [r6, #0x2]
    cmp r7, #0x9
    bls L_024
    movs r7, #0x9
L_024:
    adds r7, #0x1
    movs r0, r4
    movs r1, #0x71
    bl fn_02008538                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, r7
    bhs L_042
    subs r2, r7, r0
    movs r0, r4
    movs r1, #0x71
    movs r3, #0x4
    bl fn_02008268                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_060
L_042:
    movs r0, #0x0
    str r0, [r6]
    movs r0, r4
    movs r1, r5
    add r2, sp, #0x0
    bl fn_0200896c                       /* el instalador la reubica (tabla *_CALLS) */
    ldr r1, [sp]
    bl fn_02008678                       /* el instalador la reubica (tabla *_CALLS) */
    movs r0, r4
    movs r1, #0x71
    movs r2, #0x0
    bl fn_02008360                       /* el instalador la reubica (tabla *_CALLS) */
L_060:
    adds r5, #0x1
    cmp r5, #0x2
    blo L_00c
    movs r0, r4
    add sp, #0x4
    pop {r4, r5, r6, r7, pc}

spend:
    push {r4, lr}
    movs r4, r0
    movs r1, #0x71
    bl fn_02008538                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x1
    bls L_088
    movs r0, r4
    movs r1, #0x71
    movs r2, #0x1
    movs r3, #0x4
    bl fn_0200842c                       /* el instalador la reubica (tabla *_CALLS) */
    pop {r4, pc}
L_088:
    movs r0, #0x0
    pop {r4, pc}

description:
    push {r4, r5, r6, lr}
    bl fn_020487d4                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r4, #0x71
    bne L_0da
    ldrh r0, [r5, #0x2]
    cmp r0, #0xb
    blo L_0da
    ldrh r0, [r5, #0x1a]
    cmp r0, #0x2f
    bne L_0da
    ldr r0, dato_0dc
    ldr r4, [r0]
    cmp r4, #0x0
    beq L_0da
    movs r0, r4
    bl fn_02017974                       /* el instalador la reubica (tabla *_CALLS) */
    bl fn_0200c9a0                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x8
    bhi L_0da
    adds r6, r0, #0x1
    adds r0, #0x31
    strh r0, [r5, #0x1c]
    movs r0, r4
    bl fn_02017354                       /* el instalador la reubica (tabla *_CALLS) */
    movs r1, #0x71
    bl fn_02008538                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_0d6
    subs r0, #0x1
    cmp r0, r6
    bls L_0d6
    movs r0, r6
L_0d6:
    adds r0, #0x30
    strh r0, [r5, #0x18]
L_0da:
    pop {r4, r5, r6, pc}
dato_0dc:
    .word 0x022071dc
