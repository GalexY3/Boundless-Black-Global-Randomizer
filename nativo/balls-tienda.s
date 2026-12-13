/* CITY_BALL_CODE (38 bytes)
 * direccion-enlace: 0x02031038
 * Existencias de Poké Balls de las tiendas. Sustituye 38 bytes de arm9 en 0x02031038
 * (desplazamiento 0x2d038). Los bytes originales están en CITY_BALL_STOCK.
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
    movs r2, #0x1
    b L_01e
L_004:
    ldrh r3, [r0]
    subs r3, #0x1
    cmp r3, #0xf
    bls L_018
    subs r3, #0xf5
    subs r3, #0xf6
    cmp r3, #0x8
    bls L_018
    cmp r3, #0x54
    bne L_01a
L_018:
    str r2, [r0, #0x4]
L_01a:
    adds r0, #0x8
    subs r1, #0x1
L_01e:
    cmp r1, #0x0
    bgt L_004
    movs r0, #0x0
    bx lr
