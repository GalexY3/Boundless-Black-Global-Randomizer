/* CITY_PRICE_CODE (60 bytes)
 * Precios del mostrador de los Centros Pokémon (cityPriceHook). Sustituye el tramo de
 * rescate-y-tienda.s que empieza en CLERK_PRICE_OFFSET (228).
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
    ldr r1, dato_028
    ldr r1, [r1]
    movs r3, #0x1
    lsls r3, r1
    ldr r1, dato_02c
    tst r1, r3
    beq L_022
    cmp r6, #0x32
    bne L_016
    movs r0, #0x1
    bx lr
L_016:
    ldr r1, dato_030
    subs r1, r6, r1
    cmp r1, #0x1
    bhi L_022
    ldr r0, dato_034
    bx lr
L_022:
    ldr r3, dato_038
    bx r3
    .short 0xbf00
dato_028:
    .word 0x0221843c
dato_02c:
    .word 0xf80e7fc0
dato_030:
    .word 0x00000302
dato_034:
    .word 0x00003a98
dato_038:
    .word 0x020136c1
