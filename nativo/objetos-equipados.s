/* EQUIP_CODE (264 bytes)
 * direccion-enlace: 0x02236000
 * Objetos equipados persistentes (equipmentRuntime). Dirección dinámica, bloque de 288 bytes
 * con la marca EQI7 al final. Las BL de EQUIP_CALLS las reubica el instalador.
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


filter:
    push {r0, r2}
    adr r0, entrada_018
L_004:
    ldrh r2, [r0]
    cmp r2, #0x0
    beq L_014
    cmp r2, r1
    beq L_012
    adds r0, #0x2
    b L_004
L_012:
    movs r1, #0x9b
L_014:
    pop {r0, r2}
    bx lr

entrada_018:
    movs r5, r5
    movs r6, r5
    movs r7, r5
    movs r0, r6
    movs r1, r6
    movs r4, r6
    lsls r1, r5, #0x2
    lsls r2, r5, #0x2
    lsls r3, r5, #0x2
    lsls r4, r5, #0x2
    lsls r5, r5, #0x2
    lsls r6, r5, #0x2
    lsls r7, r2, #0x3
    lsls r1, r4, #0x4
    lsls r2, r4, #0x4
    lsls r3, r4, #0x4
    lsls r4, r4, #0x4
    lsls r5, r4, #0x4
    lsls r6, r4, #0x4
    lsls r5, r6, #0x8
    lsls r6, r6, #0x8
    lsls r7, r6, #0x8
    lsls r0, r7, #0x8
    lsls r1, r7, #0x8
    lsls r2, r7, #0x8
    lsls r7, r6, #0xc
    movs r0, r0
    .short 0xbf00

space:
    push {r3, lr}
    bl filter
    bl fn_020081f8                       /* el instalador la reubica (tabla *_CALLS) */
    pop {r3, pc}

add:
    push {r3, lr}
    bl filter
    movs r5, r1
    movs r4, r2
    pop {r3, pc}

first:
    push {r3, lr}
    bl filter
    movs r5, r0
    movs r6, r1
    pop {r3, pc}

equipment:
    push {r4, lr}
    movs r4, r0
    adr r1, dato_0d4
L_07a:
    ldrh r2, [r1]
    cmp r2, #0x0
    beq L_0a2
    cmp r2, r4
    beq L_088
    adds r1, #0x2
    b L_07a
L_088:
    ldr r0, [r5]
    ldr r0, [r0]
    cmp r0, #0x0
    bne L_09e
    movs r0, r6
    movs r1, #0x6
    movs r2, #0x0
    bl fn_0201ccf8                       /* el instalador la reubica (tabla *_CALLS) */
    cmp r0, #0x0
    bne L_0c0
L_09e:
    movs r0, #0x0
    pop {r4, pc}
L_0a2:
    ldr r0, [r5]
    ldr r0, [r0]
    cmp r0, #0x0
    beq L_0c0
    ldr r1, dato_0cc
    subs r0, r4, r1
    cmp r0, #0x10
    bls L_0bc
    movs r0, r4
    movs r1, #0x10
    bl fn_021bd884                       /* el instalador la reubica (tabla *_CALLS) */
    pop {r4, pc}
L_0bc:
    movs r0, #0x1
    pop {r4, pc}
L_0c0:
    pop {r4}
    pop {r1}
    mov lr, r1
    ldr r3, dato_0d0
    bx r3
    .short 0xbf00
dato_0cc:
    .word 0x00000224
dato_0d0:
    .word 0x0219dcf1
dato_0d4:
    .short 0x00d6, 0x00db, 0x00e6, 0x010f, 0x0113, 0x021d, 0x021e, 0x0221
    .short 0x0222, 0x0223, 0x02e6, 0x032f, 0x0333, 0x0334, 0x0335, 0x0336
    .short 0x0000, 0xbf00

count:
    ldr r0, [r7, #0x4]
    ldr r1, [r5]
    ldr r1, [r1, #0x24]
    ldr r1, [r1, #0x4]
    cmp r0, r1
    bls L_106
    movs r0, r1
L_106:
    bx lr
