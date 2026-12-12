.syntax unified
.arch armv5te
.thumb
.text
@ Fallback for installed 1.7.14 handlers without room for the full list.
@ r4 candidate, return with Z clear if excluded. Tail-call the normal check.
adr r1,blocked
loop:
ldrh r0,[r1]
cmp r0,#0
beq allowed
adds r1,#2
cmp r4,r0
bne loop
cmp r4,#0
bx lr
allowed:
ldr r3,check
bx r3
.balign 4
check: .word 0xdefacade
blocked:
