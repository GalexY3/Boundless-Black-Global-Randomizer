/* Overlay 12, 0x021571ea through 0x02157251 in Boundless Black 2.
 * Link .text at 0x021571ea and supply the absolute Thumb symbols below.
 * direccion-enlace: 0x021571ea (la lee compilar-todo.py)
 * The HTML files each embed the resulting 104 bytes.
 */
.syntax unified
.arch armv5te
.thumb
.text
.global badge_egg_hatch
.thumb_func
badge_egg_hatch:
    /* r0 = new Pokémon, r7 = script form, r4 = heap.
     * The reward scripts reserve form 0x80 for a base-form egg.
     */
    adds r5, r0, #0
    cmp r7, #0x80
    str r7, [sp, #0x14]
    beq .Ltrainer_name
    movs r1, #0x6f
    adds r2, r7, #0
    bl PokemonParty_SetParam          /* 0x0201cd1d */

.Ltrainer_name:
    ldr r0, [sp, #0x0c]              /* PlayerInfo from the function entry */
    adds r1, r4, #0
    bl CopyTrainerName               /* 0x02008bb1 */
    adds r7, r0, #0
    adds r0, r5, #0
    movs r1, #0x8d
    adds r2, r7, #0
    bl PokemonParty_SetParam
    adds r0, r7, #0
    bl GFL_StringBufFree             /* 0x02048565 */

    ldr r0, [sp, #0x14]
    cmp r0, #0x80
    beq .Lfast
    adds r0, r5, #0
    movs r1, #0x6f
    movs r2, #0
    bl PokemonParty_GetParam          /* 0x0201ccf9 */
    lsls r1, r0, #16
    lsrs r1, r1, #16
    ldr r0, [sp, #0x10]              /* Species from the script operand */
    adds r2, r4, #0
    bl PML_PersonalLoad               /* 0x02020275 */
    adds r7, r0, #0
    movs r1, #0x15                    /* PERSONAL_HATCH_CYCLES */
    bl PML_PersonalGetParam           /* 0x020202ad */
    str r0, [sp, #0x14]
    adds r0, r7, #0
    bl PML_PersonalFree               /* 0x020202a5 */
    ldr r2, [sp, #0x14]
    b .Lsave_cycles

.Lfast:
    movs r2, #1
.Lsave_cycles:
    adds r0, r5, #0
    movs r1, #9                       /* PKM_PARAM_HAPPINESS holds egg cycles */
    bl PokemonParty_SetParam
    mov r8, r8
    mov r8, r8
