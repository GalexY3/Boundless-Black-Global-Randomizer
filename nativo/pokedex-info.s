/* makeDex154 (160 bytes)
 * direccion-enlace: 0x02236000
 * Controlador INFO de la Pokédex (makeDex154). El juego guarda el texto inglés de cada especie
 * al abrir la ficha; solo este controlador por fotograma puede sustituirlo y repintar.
 * Las BL de la lista del instalador se reubican.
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
    mov r3, lr
    ldr r2, dato_08c
    cmp r3, r2
    bne rutina_07e
    subs r3, #0x1
    ldrh r3, [r3]
    ldr r2, dato_090
    cmp r3, r2
    bne rutina_07e
    ldr r3, [r5, #0x4]
    ldr r2, [r3, #0x8]
    cmp r2, #0x0
    beq rutina_07e
    push {r3, r4, r5, r7, lr}
    sub sp, #0x4
    movs r5, r3
    bl rutina_07e
    movs r4, r0
    ldr r3, dato_094
    bics r6, r3
    ldr r2, dato_098
    tst r0, r2
    beq L_078
    movs r7, #0x7c
    lsls r7, r7, #0x2
    movs r2, #0x8
    tst r4, r2
    bne L_050
    movs r2, #0x4
    tst r4, r2
    beq L_044
    ldr r7, dato_09c
    b L_050
L_044:
    bl fn_0203df20                       /* el instalador la reubica (tabla *_CALLS) */
    lsrs r0, r0, #0x8
    movs r1, #0x3
    ands r0, r1
    adds r7, r7, r0
L_050:
    movs r0, #0x7c
    lsls r0, r0, #0x2
    ldr r0, [r5, r0]
    bl fn_020487d4                       /* el instalador la reubica (tabla *_CALLS) */
    movs r0, #0x0
    movs r1, #0x2
    movs r2, r7
    ldrh r3, [r5]
    bl fn_0204875c                       /* el instalador la reubica (tabla *_CALLS) */
    movs r2, #0x7c
    lsls r2, r2, #0x2
    str r0, [r5, r2]
    movs r0, r5
    bl fn_0219e854                       /* el instalador la reubica (tabla *_CALLS) */
    movs r0, r5
    bl fn_0219e34c                       /* el instalador la reubica (tabla *_CALLS) */
L_078:
    movs r0, r4
    add sp, #0x4
    pop {r3, r4, r5, r7, pc}
rutina_07e:
    push {r3, lr}
    bl fn_0203d2d8                       /* el instalador la reubica (tabla *_CALLS) */
    bl fn_0203dee4                       /* el instalador la reubica (tabla *_CALLS) */
    pop {r3, pc}
    .short 0xbf00
dato_08c:
    .word 0x021a2bbb
dato_090:
    .word 0x00001c29
dato_094:
    .word 0x00000300
dato_098:
    .word 0x0000030c
dato_09c:
    .word 0x000001ba
