/* WILD_SHINY_RETRY_CODE (112 bytes)
 * direccion-enlace: 0x02201c90
 * Reintentos shiny de encuentros salvajes (installWildShinyRerolls).
 * Dirección dinámica (siguiente hueco de arm9). El gancho está en ov36 0x021a156e.
 * Las dos BL de 0x16 y 0x52 son marcadores: el instalador las dirige a 0x02201d3c.
 * Dirección de referencia 0x02201c90: solo sirve para comprobar el blob; el instalador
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
    push {r4, r5, r6, r7, lr}
    sub sp, #0x1c
    str r3, [sp, #0x10]
    ldr r6, [sp, #0x34]
    ldr r3, [sp, #0x30]
    str r6, [sp, #0x4]
    str r3, [sp]
    ldr r3, [sp, #0x10]
    movs r5, r0
    movs r7, r1
    str r2, [sp, #0xc]
    bl fn_02201d3c                       /* el instalador la reubica (tabla *_CALLS) */
    movs r4, r0
    cmp r6, #0x2
    bne L_05e
    lsrs r3, r5, #0x10
    eors r3, r5
    str r3, [sp, #0x14]
    adds r6, #0xd
L_028:
    movs r2, #0x1
    ldr r3, [sp, #0x14]
    eors r3, r4
    tst r3, r2
    beq L_064
    movs r1, #0x80
    lsls r1, r1, #0x18
    orrs r1, r4
L_038:
    movs r0, r5
    ldr r3, dato_06c
    blx r3
    cmp r0, #0x0
    bne L_05e
    movs r3, #0x2
    str r3, [sp, #0x4]
    ldr r3, [sp, #0x30]
    movs r1, r7
    str r3, [sp]
    movs r0, r5
    ldr r3, [sp, #0x10]
    ldr r2, [sp, #0xc]
    bl fn_02201d3c                       /* el instalador la reubica (tabla *_CALLS) */
    subs r6, #0x1
    movs r4, r0
    cmp r6, #0x0
    bne L_028
L_05e:
    movs r0, r4
    add sp, #0x1c
    pop {r4, r5, r6, r7, pc}
L_064:
    lsls r1, r4, #0x1
    lsrs r1, r1, #0x1
    b L_038
    .short 0x46c0
dato_06c:
    .word 0x0201cdd9
