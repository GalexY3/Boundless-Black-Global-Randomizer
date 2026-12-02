.syntax unified
.cpu arm946e-s
.thumb
.section .text.entry, "ax"
.global TrainerMegaHook
.thumb_func
TrainerMegaHook:
    push {r1, r2, r3, lr}
    sub sp, #16
    adr r0, MegaTable
    str r0, [sp]
    str r5, [sp, #4]
    ldr r0, [sp, #36]
    str r0, [sp, #8]
    movs r0, r4
    movs r1, r6
    movs r2, r7
    ldr r3, [sp, #44]
    bl SelectTrainerMega
    add sp, #16
    cmp r0, #0
    beq normal_slot
    pop {r1, r2, r3}
    pop {r0}
    adds r0, #0x5c
    bx r0
normal_slot:
    pop {r1, r2, r3}
    pop {r0}
    mov lr, r0
    ldrb r0, [r7]
    movs r1, #1
    bx lr
