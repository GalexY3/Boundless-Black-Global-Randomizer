/* BB_DEX_MODE_CODE (68 bytes)
 * Lista de la Pokédex (dexRuntime). La lista regional resta uno por Victini sin ver.
 * Si los cinco conjuntos regionales de vistos y capturados están vacíos, elige la nacional.
 * Va seguida de la máscara regional de 84 bytes y de pokedex-mensaje.s.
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
    ldr r1, [r0, #0x4]
    lsls r1, r1, #0x14
    lsrs r1, r1, #0x1e
    bne L_040
    push {r4, r5, r6, lr}
    adds r0, #0x8
    adr r2, dato_044
    movs r3, #0x15
L_010:
    ldm r2!, {r4}
    movs r5, r0
    ldr r1, [r5]
    adds r5, #0x54
    ldr r6, [r5]
    orrs r1, r6
    adds r5, #0x54
    ldr r6, [r5]
    orrs r1, r6
    adds r5, #0x54
    ldr r6, [r5]
    orrs r1, r6
    adds r5, #0x54
    ldr r6, [r5]
    orrs r1, r6
    tst r1, r4
    bne L_03c
    adds r0, #0x4
    subs r3, #0x1
    bne L_010
    movs r0, #0x1
    pop {r4, r5, r6, pc}
L_03c:
    movs r0, #0x0
    pop {r4, r5, r6, pc}
L_040:
    movs r0, r1
    bx lr
    .set dato_044, inicio + 0x44          /* fuera del blob o dentro de otro elemento */
