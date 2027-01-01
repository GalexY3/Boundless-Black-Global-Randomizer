/* Overlay 170 begins at 0x0217f600. The installer copies this section at
   offset 0x28e0 and reserves the region from 0x6d90 for compact
   battle memory (legacy layout: 0x6d20). */
SECTIONS {
  . = 0x02181ee0;
  .text : {
    *(.text*) *(.rodata*)
    . = ALIGN(4);
  }
  /DISCARD/ : { *(.ARM.exidx*) *(.ARM.attributes) *(.comment) }
}
