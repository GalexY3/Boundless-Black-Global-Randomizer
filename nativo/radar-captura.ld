SECTIONS {
  . = 0x021a0ac0;
  .radar : {
    *(.text*) *(.rodata*) *(.data*)
    *(.bss*) *(COMMON)
    . = ALIGN(4);
  }
  /DISCARD/ : { *(.ARM.exidx*) *(.ARM.attributes) *(.comment) }
}
