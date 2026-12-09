.syntax unified
.arch armv5te
.thumb
.section .text
.global ResolveRunScriptItem
.thumb_func
ResolveRunScriptItem:
    push {r4,lr}
    movs r4,r1
    ldr r3,resolve_value
    blx r3
    movs r1,r0
    movs r0,r4
    bl ResolveRunItem
    pop {r4,pc}

.global ResolveRunItem
.thumb_func
ResolveRunItem:
    lsrs r2,r1,#12
    cmp r2,#13
    beq tagged
    movs r0,r1
    bx lr

tagged:
    push {r4,r5,r6,r7,lr}
    sub sp,#4
    movs r7,r1
    lsls r4,r1,#20
    lsrs r4,r4,#20
    ldr r5,data
    ldr r2,[r5]
    adds r5,#8
    str r2,[sp]
find_group:
    ldrh r6,[r5]
    adds r5,#2
    cmp r6,#0
    beq invalid
    cmp r4,r6
    blo found
    subs r4,r4,r6
    lsls r2,r6,#1
    adds r5,r5,r2
    b find_group

found:
    ldr r3,get_player_info
    blx r3
    ldr r3,get_full_trainer_id
    blx r3
    ldr r2,[sp]
    eors r0,r2
    eors r0,r6
    lsrs r2,r0,#16
    eors r0,r2
    ldr r2,mix_multiplier
    muls r0,r2
    lsrs r2,r0,#16
    eors r0,r2
    ldr r2,mix_multiplier
    muls r0,r2
    lsrs r0,r0,#16
    muls r0,r6
    lsrs r0,r0,#16
    adds r0,r0,r4
    cmp r0,r6
    blo load_item
    subs r0,r0,r6
load_item:
    lsls r0,r0,#1
    ldrh r0,[r5,r0]
    b done
invalid:
    movs r0,r7
done:
    add sp,#4
    pop {r4,r5,r6,r7,pc}

// The shop passes its GameData into an unused GetGameDataPlayerInfo call.
.global RememberShopGameData
.thumb_func
RememberShopGameData:
    ldr r1,data
    str r0,[r1,#4]
    bx lr

// Decode the cash-shop list before it checks the first item or calculates prices.
.global LoadRunShopStock
.thumb_func
LoadRunShopStock:
    ldr r3,[sp,#12]
    ldrb r3,[r3,r4]
    push {r4,r5,r6,lr}
    movs r6,r3
    ldr r3,load_shop_stock
    blx r3
    movs r4,r0
    movs r5,r0
cash_loop:
    cmp r6,#0
    beq cash_done
    ldrh r1,[r5]
    ldr r0,data
    ldr r0,[r0,#4]
    bl ResolveRunItem
    strh r0,[r5]
    adds r5,#2
    subs r6,#1
    b cash_loop
cash_done:
    movs r0,r4
    pop {r4,r5,r6,pc}

// The resolved item must label the option and fill the corresponding sale entry.
.global AppendRunShopOption
.thumb_func
AppendRunShopOption:
    push {r0,r1,r2,r4,r5,lr}
    sub sp,#8
    movs r1,r3
    ldr r0,data
    ldr r0,[r0,#4]
    bl ResolveRunItem
    movs r4,r0
    ldr r0,[sp,#32]
    str r0,[sp]
    ldr r0,[sp,#8]
    ldr r1,[sp,#12]
    ldr r2,[sp,#16]
    movs r3,r4
    ldr r5,append_shop_option
    blx r5
    movs r3,r4
    add sp,#8
    pop {r0,r1,r2,r4,r5,pc}

// Bins calculate a TM ID from their coordinates. Convert it once before both
// the ownership check and the award consume the script variable.
.global ResolveRunBinTm
.thumb_func
ResolveRunBinTm:
    push {r4,r5,r6,r7,lr}
    sub sp,#4
    movs r4,r0
    movs r5,r1
    ldr r3,read_var
    blx r3
    movs r7,r0
    movs r0,r4
    movs r1,r5
    ldr r3,read_any
    blx r3
    ldr r4,data
    adds r4,#8
    ldrh r6,[r4]
    adds r4,#2
    movs r2,#0
bin_find:
    cmp r2,r6
    bhs bin_done
    lsls r3,r2,#1
    ldrh r3,[r4,r3]
    cmp r0,r3
    beq bin_resolve
    adds r2,#1
    b bin_find
bin_resolve:
    ldr r3,token_start
    adds r1,r2,r3
    str r1,[sp]
    movs r0,r5
    ldr r3,get_game_data
    blx r3
    ldr r1,[sp]
    bl ResolveRunItem
    strh r0,[r7]
bin_done:
    movs r0,#0
    add sp,#4
    pop {r4,r5,r6,r7,pc}

    .p2align 2,0
resolve_value: .word 0x02153f6d
get_player_info: .word 0x0201736d
get_full_trainer_id: .word 0x02008bd1
mix_multiplier: .word 0x045d9f3b
load_shop_stock: .word 0x022183c5
append_shop_option: .word 0x021ac661
read_var: .word 0x021548e9
read_any: .word 0x02154911
get_game_data: .word 0x02155175
token_start: .word 0xd000
data: .word 0xdefacade
