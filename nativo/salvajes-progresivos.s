/* FIELD_PROGRESS_CODE (88 bytes)
 * direccion-enlace: 0x02232b00
 * Salvajes progresivos por medallas (progressPayload). Se coloca en el byte 0xa80 del
 * bloque de la cláusula de capturas, es decir en 0x02232b00. FIELD_PROGRESS_HOOKS
 * llama aquí desde ov36. El instalador añade las bandas en +160 y la lista en +192.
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
    push {r3, r4, r5, r6, r7, lr}
    movs r4, r0
    movs r5, r2
    bl fn_021a0bf4
    movs r6, r0
    cmp r6, #0x0
    beq L_04c
    cmp r6, #0x2
    bhi L_04c
    ldr r0, [r4]
    bl fn_02017974
    bl fn_0200c9a0
    cmp r0, #0x7
    bls L_024
    movs r0, #0x7
L_024:
    lsls r0, r0, #0x2
    ldr r7, dato_050
    adds r4, r7, r0
    movs r7, r6
L_02c:
    ldrh r0, [r4, #0x2]
    bl fn_02005748
    ldrh r1, [r4]
    adds r0, r0, r1
    lsls r0, r0, #0x1
    ldr r1, dato_054
    ldrh r0, [r1, r0]
    lsrs r1, r0, #0xb
    strb r1, [r5, #0x5]
    lsls r0, r0, #0x15
    lsrs r0, r0, #0x15
    strh r0, [r5]
    adds r5, #0x14
    subs r7, #0x1
    bne L_02c
L_04c:
    movs r0, r6
    pop {r3, r4, r5, r6, r7, pc}
dato_050:
    .word 0x02232ba0
dato_054:
    .word 0x02232bc0
