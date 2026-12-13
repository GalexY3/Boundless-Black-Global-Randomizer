/* FINAL_CODE (304 bytes)
 * direccion-enlace: 0x02235ff4
 * Evoluciones de encuentros (finalEncounterCode). Dirección dinámica. El instalador añade la
 * tabla de pares en FINAL_OFF.table (304) y la marca EVO1. Las BL de FINAL_CALLS se reubican.
 * Dirección de referencia 0x02235ff4: solo sirve para comprobar el blob; el instalador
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

inicio:

map:
    cmp r2, #0x32
    blo L_028
    cmp r2, #0x64
    bhi L_028
    push {r4, r5, lr}
    lsls r3, r1, #0xb
    adds r3, r0, r3
    adr r4, table
L_010:
    ldrh r5, [r4]
    cmp r5, #0x0
    beq L_026
    cmp r5, r3
    beq L_01e
    adds r4, #0x4
    b L_010
L_01e:
    ldrh r3, [r4, #0x2]
    lsrs r1, r3, #0xb
    lsls r0, r3, #0x15
    lsrs r0, r0, #0x15
L_026:
    pop {r4, r5, pc}
L_028:
    bx lr
    .short 0xbf00

wild:
    push {r2, lr}
    ldrh r0, [r4]
    ldrb r1, [r4, #0x5]
    ldrb r2, [r4, #0x4]
    bl map
    strh r0, [r4]
    strb r1, [r4, #0x5]
    pop {r2, pc}
    .short 0xbf00

gift:
    push {r0, r1, r2, r3, lr}
    movs r6, r0
    movs r5, r1
    ldr r0, [r5, #0x4]
    ldr r1, [r5, #0x8]
    ldr r2, [r5, #0xc]
    bl map
    str r0, [r5, #0x4]
    str r1, [r5, #0x8]
    pop {r0, r1, r2, r3, pc}
    .short 0xbf00

train:
    push {r0, r1, r2, r3, r4, r5, r6, r7, lr}
    ldr r4, [sp, #0x8c]
    ldr r5, [sp, #0x94]
    ldrb r6, [r5, #0x3]
    cmp r6, #0x6
    bhi L_090
    ldrb r7, [r5]
    cmp r7, #0x3
    bhi L_090
    movs r0, #0x1
    ands r0, r7
    lsls r0, r0, #0x3
    movs r1, #0x2
    ands r7, r1
    adds r7, r7, r0
    adds r7, #0x8
L_078:
    cmp r6, #0x0
    beq L_090
    ldrh r0, [r4, #0x4]
    ldrh r1, [r4, #0x6]
    ldrh r2, [r4, #0x2]
    bl map
    strh r0, [r4, #0x4]
    strh r1, [r4, #0x6]
    adds r4, r4, r7
    subs r6, #0x1
    b L_078
L_090:
    pop {r0, r1, r2, r3, r4, r5, r6, r7}
    cmp r0, #0x1
    pop {pc}
    .short 0xbf00

roam:
    push {r1, r2, r3, lr}
    movs r0, r1
    movs r1, #0x0
    bl map
    str r0, [sp]
    pop {r1, r2, r3}
    pop {r0}
    mov lr, r0
    movs r0, r5
    push {r4}
    ldr r4, dato_0b8
    mov r12, r4
    pop {r4}
    bx r12
    .short 0xbf00
dato_0b8:
    .word 0x0201c465

facility:
    push {r3, r4, r5, r6, r7, lr}
    sub sp, #0x40
    movs r4, r0
    movs r5, r1
    movs r6, r2
    mov r7, sp
    movs r3, #0x0
L_0ca:
    ldr r0, [r4, r3]
    str r0, [r7, r3]
    adds r3, #0x4
    cmp r3, #0x3c
    blo L_0ca
    ldrh r0, [r7]
    lsrs r1, r0, #0xb
    lsls r0, r0, #0x15
    lsrs r0, r0, #0x15
    bl map
    lsls r3, r1, #0xb
    adds r3, r0, r3
    ldrh r2, [r7]
    cmp r3, r2
    beq L_0f6
    strh r3, [r7]
    movs r2, #0x1a
    bl fn_0201ef1c                       /* el instalador la reubica (tabla *_CALLS) */
    movs r3, #0x20
    strb r0, [r7, r3]
L_0f6:
    movs r0, r7
    movs r1, r5
    movs r2, r6
    bl fn_02162648                       /* el instalador la reubica (tabla *_CALLS) */
    add sp, #0x40
    pop {r3, r4, r5, r6, r7, pc}

rematch:
    push {r0, r1, r2, r3, lr}
    movs r2, r0
    movs r0, r7
    movs r1, #0x0
    bl map
    movs r7, r0
    pop {r0, r1, r2, r3}
    str r0, [sp, #0x24]
    movs r0, r4
    pop {pc}
    .short 0xbf00

actualtrade:
    cmp r6, #0x1
    beq L_126
    ldr r3, [sp, #0x68]
    movs r2, r6
    bx lr
L_126:
    movs r4, #0x0
    ldr r3, dato_12c
    bx r3
dato_12c:
    .word 0x02200a3f
    .set table, inicio + 0x130          /* fuera del blob o dentro de otro elemento */
