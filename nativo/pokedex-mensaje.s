/* BB_DEX_MESSAGE_CODE (40 bytes)
 * Cargador de mensajes de la Pokédex (dexRuntime). Recibe (modo, archivo, banco, heap).
 * Con Select pulsado conserva el banco 442; si no, la ficha de capturados lee el banco paralelo.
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
    cmp r1, #0x2
    bne L_016
    ldr r4, dato_01c
    cmp r2, r4
    bne L_016
    ldr r4, dato_020
    ldrh r4, [r4]
    movs r5, #0x4
    tst r4, r5
    beq L_016
    ldr r2, dato_024
L_016:
    str r2, [sp, #0x4]
    movs r5, r3
    bx lr
dato_01c:
    .word 0x000001ba
dato_020:
    .word 0x04000130
dato_024:
    .word 0x000001f0
