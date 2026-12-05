/* BAN155_NATIVE (136 bytes)
 * Veto de movimientos fulminantes (banOhkoEdition). Dirección dinámica con la marca KHO5.
 *
 * Desensamblado mecánico del blob publicado (nativo/herramientas/desensamblar.py),
 * comprobado byte a byte con compilar-todo.py. Los nombres entrada_/rutina_/L_/dato_
 * son automáticos; los demás vienen de las tablas *_OFF de los HTML.
 */
.syntax unified
.arch armv5te
.thumb
.text


read_move:
    push {r3, lr}
    lsls r0, r0, #0x1
    ldrh r0, [r6, r0]
    bl rutina_05a
    movs r4, r0
    pop {r3, pc}

max_pp_move:
    lsls r0, r0, #0x1
    ldrh r0, [r6, r0]
    b rutina_05a

write_move:
    push {r0, lr}
    movs r0, r4
    bl rutina_05a
    movs r4, r0
    pop {r0, r1}
    lsls r0, r0, #0x1
    bx r1

egg_table:
    push {r0, r1, r2, lr}
    movs r4, r0
    ldrh r5, [r4]
    movs r1, r5
L_02c:
    cmp r1, #0x0
    beq L_03e
    lsls r2, r1, #0x1
    ldrh r0, [r4, r2]
    bl rutina_05a
    strh r0, [r4, r2]
    subs r1, #0x1
    b L_02c
L_03e:
    pop {r0, r1, r2, pc}

metro_exclude:
    cmp r2, #0xc
    beq L_056
    cmp r2, #0x20
    beq L_056
    cmp r2, #0x5a
    beq L_056
    ldr r3, dato_07c
    cmp r2, r3
    beq L_056
    ldr r3, dato_084
    bx r3
L_056:
    movs r0, #0x1
    bx lr
rutina_05a:
    cmp r0, #0xc
    bne L_062
    movs r0, #0xa3
    bx lr
L_062:
    cmp r0, #0x20
    bne L_06a
    movs r0, #0x1e
    bx lr
L_06a:
    cmp r0, #0x5a
    bne L_072
    ldr r0, dato_080
    bx lr
L_072:
    ldr r3, dato_07c
    cmp r0, r3
    bne L_07a
    movs r0, #0xc4
L_07a:
    bx lr
dato_07c:
    .word 0x00000149
dato_080:
    .word 0x0000020b
dato_084:
    .word 0x021bd6a5
