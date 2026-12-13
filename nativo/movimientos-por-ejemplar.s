.syntax unified
.thumb
.text

/* Preserve the native learnset levels and change its moves in the copy
 * returned to each caller. r3 carries the Pokémon, whose PID is in word 0. */
default_moves:
    movs r3, r6
    b load
level_moves:
    ldr r3, [sp, #4]
    b load
remember_moves:
    movs r3, r5
    b load
daycare_moves:
    movs r3, r6
load:
    push {r4, r5, r6, r7, lr}
    sub sp, #4
    movs r4, r2
    movs r5, r2
    ldr r7, [r3]
    ldr r6, learnset
    blx r6
    ldr r6, seed
    eors r7, r6
    bne start
    ldr r7, nonzero
start:
    movs r6, #0
next:
    ldrh r0, [r5, #2]
    cmp r0, #100
    bhi done
    cmp r6, #26
    bhs done
    /* Skip special moves (such as evolution requirements) and event-only
     * entries. The original slot still contributes to the sequence. */
    bl advance
    ldrh r0, [r5, #2]
    cmp r0, #0
    beq keep
    ldrh r0, [r5]
    adr r1, protected
check_protected:
    ldrh r2, [r1]
    cmp r2, #0
    beq pick
    cmp r0, r2
    beq keep
    adds r1, #2
    b check_protected
pick:
    lsls r0, r7, #24
    lsrs r0, r0, #24
    cmp r6, #0
    bne candidate
    movs r1, #31
    ands r0, r1
candidate:
    lsls r0, r0, #1
    ldr r1, pool_address
    ldrh r0, [r1, r0]
    movs r1, r4
check_unique:
    cmp r1, r5
    bhs write
    ldrh r2, [r1]
    cmp r0, r2
    beq retry
    adds r1, #4
    b check_unique
retry:
    /* Linear probing keeps the PRNG sequence independent of earlier rows. */
    ldr r1, pool_address
    movs r2, #0
retry_find:
    ldrh r3, [r1, r2]
    cmp r0, r3
    beq retry_next
    adds r2, #2
    b retry_find
retry_next:
    adds r2, #2
    lsls r0, r2, #23
    lsrs r0, r0, #24
    b candidate
write:
    strh r0, [r5]
keep:
    adds r5, #4
    adds r6, #1
    b next
done:
    add sp, #4
    pop {r4, r5, r6, r7, pc}

advance:
    lsls r0, r7, #13
    eors r7, r0
    lsrs r0, r7, #17
    eors r7, r0
    lsls r0, r7, #5
    eors r7, r0
    bx lr

.balignw 4, 0xbf00
learnset:      .word 0x02020261
seed:          .word 0xdec01501
nonzero:       .word 0x9e3779b9
pool_address:  .word 0xdec01502
protected:
