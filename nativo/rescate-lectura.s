/* WIPE_GET (36 bytes)
 * direccion-enlace: 0x02236000
 * Reglas de rescate Nuzlocke, lectura (installWipeRules). Va justo después de rescate-premio.s.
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
    push {r4, lr}
    cmp r0, #0x0
    beq L_01e
    bl fn_02017a0c                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    beq L_01e
    movs r1, #0x2
    lsls r1, r1, #0x8
    adds r0, r0, r1
    ldr r2, [r0]
    ldr r1, dato_020
    cmp r1, r2
    beq L_01e
    movs r0, #0x0
L_01e:
    pop {r4, pc}
dato_020:
    .word 0x31505742
