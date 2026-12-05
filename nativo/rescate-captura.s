/* WIPE_CAPTURE_CODE (94 bytes)
 * Captura con rescate (captureInstall). Tercer tramo del bloque WIPE.
 * La BL de +4 la dirige el instalador al lector (rescate-lectura.s).
 * Los ganchos 0x022320ca y 0x0223223a de la cláusula de capturas llaman a +0 y +68.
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
    push {r0, lr}
    ldr r0, [r4, #0x70]
    .inst.n 0xf000, 0xfffc               /* marcador: el instalador la dirige a una dirección que decide al instalar */
    movs r3, r0
    pop {r0, r1}
    mov lr, r1
    movs r2, #0x0
    str r2, [r5, #0xc]
    cmp r3, #0x0
    beq L_03a
    ldrb r2, [r3, #0x4]
    cmp r2, #0x0
    beq L_03a
    cmp r2, #0x5
    bhi L_03a
    adds r3, #0x4
    str r3, [r5, #0xc]
    adds r0, #0x4
    lsrs r1, r6, #0x3
    adds r0, r0, r1
    movs r2, #0x7
    ands r6, r2
    movs r2, #0x1
    lsls r2, r6
    str r0, [r5]
    str r2, [r5, #0x4]
    ldr r3, dato_040
    bx r3
L_03a:
    adds r0, #0x4
    lsrs r1, r6, #0x3
    bx lr
dato_040:
    .word 0x02232145

entrada_044:
    ldr r3, [r4, #0xc]
    cmp r3, #0x0
    beq L_058
    ldrb r2, [r3]
    cmp r2, #0x0
    beq L_054
    subs r2, #0x1
    strb r2, [r3]
L_054:
    movs r2, #0x0
    str r2, [r4, #0xc]
L_058:
    ldr r0, [r4]
    ldrb r1, [r0]
    bx lr
