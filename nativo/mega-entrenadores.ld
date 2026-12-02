SECTIONS {
  .text 0 : {
    *(.text.entry)
    *(.text*)
    *(.rodata*)
    . = ALIGN(4);
    MegaTable = .;
  }
  /DISCARD/ : { *(.ARM.exidx*) *(.ARM.extab*) *(.comment*) }
}
