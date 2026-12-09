.syntax unified
.arch armv5te
.thumb
.text

.thumb_func
tm_move_for_item:
    push {r4,lr}
    movs r4,r0
    ldr r3,=0x02026abd              @ PML_ItemIsTM
    blx r3
    cmp r0,#0
    beq 1f
    movs r0,r4
    ldr r3,=0x02026ae5              @ PML_ItemGetTMMoveID
    blx r3
1:  pop {r4,pc}

.global tm_move_palette
.thumb_func
tm_move_palette:
    push {r4,lr}
    movs r4,r0
    bl tm_move_for_item
    cmp r0,#0
    beq 1f
    ldr r3,=0x02021721              @ PML_MoveGetType
    blx r3
    cmp r0,#17
    bhi 1f
    adr r1,tm_palettes
    lsls r0,r0,#1
    ldrh r0,[r1,r0]
    pop {r4,pc}
1:  movs r0,r4
    movs r1,#1
    ldr r3,=0x02211171              @ Original item palette lookup
    blx r3
    pop {r4,pc}

.global tm_move_description
.thumb_func
tm_move_description:
    push {r2,r3,r5,lr}
    movs r0,r4                      @ Item description index in caller
    bl tm_move_for_item
    ldr r2,[sp]                     @ Original item description bank (63)
    cmp r0,#0
    beq 1f
    movs r4,r0                      @ Use this move's entry in the move bank
    movs r2,#201
    lsls r2,r2,#1                   @ Move description bank (402)
1:  ldr r3,[sp,#4]                  @ Original heap ID
    movs r0,#0
    movs r1,#2
    ldr r5,=0x0204875d              @ GFL_MessageSystemLoadData
    blx r5
    pop {r2,r3,r5,pc}

.balign 4
tm_palettes:
    .short 402,398,413,403,410,412,610,411,408
    .short 406,400,405,409,401,404,399,407,1484
.ltorg
