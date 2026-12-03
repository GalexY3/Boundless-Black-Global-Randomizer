SECTIONS {
  .text 0 : {
    *(.text*)
    *(.rodata*)
    . = ALIGN(4);
  }
  /DISCARD/ : { *(.ARM.exidx*) *(.ARM.extab*) *(.comment*) }
}
