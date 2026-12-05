/* BEL_SCENE_CODE (236 bytes)
 * direccion-enlace: 0x0219fe20
 * Escena del maletín de Bel (installBelScene). Se añade al final del overlay 316
 * (0x0219ce80 + 0x2fa0 = 0x0219fe20). BEL_EDITS redirige el código original hacia aquí.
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
    push {r4, r5, r6, lr}
    ldr r0, dato_0d8
    ldr r0, [r0]
    bl fn_02017394
    movs r4, r0
    ldr r5, dato_0dc
    ldr r6, dato_0e4
L_010:
    movs r0, r4
    movs r1, r5
    bl fn_02019294
    ldrh r0, [r0]
    strh r0, [r6]
    adds r6, #0x2
    adds r5, #0x1
    ldr r0, dato_0e0
    cmp r5, r0
    bls L_010
    bl fn_0204e038
    pop {r4, r5, r6, pc}

entrada_02c:
    push {r4, r5, r6, r7, lr}
    sub sp, #0x18
    ldr r4, [sp, #0x2c]
    movs r0, r4
    bl fn_02033e24
    movs r5, r0
    movs r2, #0x0
    str r2, [sp]
    str r2, [sp, #0x4]
    str r2, [sp, #0x8]
    str r2, [sp, #0xc]
    movs r1, #0x1
    str r1, [sp, #0x10]
    str r4, [sp, #0x14]
    ldr r1, dato_0e4
    lsls r3, r6, #0x1
    ldrh r1, [r1, r3]
    movs r3, #0x0
    bl fn_02033e78
    movs r4, r0
    movs r0, r5
    bl fn_0204ab0c
    movs r0, r4
    add sp, #0x18
    pop {r4, r5, r6, r7, pc}

entrada_064:
    push {r3, r4, r5, r6, r7, lr}
    sub sp, #0x10
    movs r5, r2
    movs r6, r3
    bl fn_02033768
    movs r7, r0
    ldr r1, dato_0e4
    lsls r2, r4, #0x1
    ldrh r1, [r1, r2]
    movs r2, #0x0
    movs r3, #0x0
    str r2, [sp]
    str r2, [sp, #0x4]
    str r2, [sp, #0x8]
    bl fn_020337dc
    movs r1, r0
    movs r0, r7
    movs r2, r5
    movs r3, r6
    bl fn_0204b354
    add sp, #0x10
    pop {r3, r4, r5, r6, r7, pc}
    .short 0xbf00

entrada_098:
    push {r4, r5, lr}
    ldrh r2, [r0]
    strh r2, [r1]
    adds r0, #0x2
    adds r1, #0x2
    ldr r4, dato_0e8
    movs r5, #0xf
L_0a6:
    ldrh r2, [r0]
    lsrs r2, r2, #0x3
    ands r2, r4
    strh r2, [r1]
    adds r0, #0x2
    adds r1, #0x2
    subs r5, #0x1
    bne L_0a6
    pop {r4, r5, pc}

entrada_0b8:
    push {r4, r5, r6, lr}
    movs r4, r0
    movs r5, r2
    bl fn_020243d0
    movs r0, r5
    movs r1, #0x0
    movs r2, #0x6
    bl fn_0201ef1c
    movs r2, r0
    movs r0, r4
    movs r1, #0x0
    bl fn_02024598
    pop {r4, r5, r6, pc}
dato_0d8:
    .word 0x022071dc
dato_0dc:
    .word 0x000041a2
dato_0e0:
    .word 0x000041a4
dato_0e4:
    .word 0x0219fa94
dato_0e8:
    .word 0x00000c63
