typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;

typedef struct {
    u16 species;
    u16 stone;
    u8 form;
    u8 bands;
    u8 final;
    u8 reserved;
} MegaOption;

typedef struct {
    u32 count;
    MegaOption options[];
} MegaTable;

u32 SelectTrainerMega(const u8 *trainer, u16 *member, const u8 *settings, u32 band,
                      const MegaTable *table, const u16 *sourceMember, u32 sourceStride) {
    if (!(trainer[0] & 2)) return 0;
    const u16 original = member[2];
    const u16 form = member[3];
    const u16 stone = member[4];
    u32 count = table->count;
    const MegaOption *options = table->options;
    u32 isRayquaza = 0;
    if (original == 384 && form == 0 && sourceStride == 18) {
        for (u32 move = 5; move < 9; ++move) {
            if (sourceMember[move] == 620) isRayquaza = 1;
        }
    }
    if (!isRayquaza) {
        if (!stone) return 0;
        u32 source = 0;
        while (source < count) {
            const MegaOption *option = &options[source];
            if (option->species == original && option->stone == stone && option->form == form) break;
            ++source;
        }
        if (source == count) return 0;
    }
    if (!(settings[0] & 1)) return 1;

    u16 eligible[128];
    u32 total = 0;
    u32 mask = 1u << band;
    u32 needsFinal = member[1] >= 50;
    u32 lastSpecies = 0;
    for (u32 i = 0; i < count; ++i) {
        const MegaOption *option = &options[i];
        if (!(option->bands & mask) || (needsFinal && !option->final)) continue;
        if (option->species == original || option->species == lastSpecies) continue;
        eligible[total++] = i;
        lastSpecies = option->species;
    }
    if (total) {
        u32 index = ((u32 (*)(u32))0x02005749)(total);
        const MegaOption *choice = &options[eligible[index]];
        member[2] = choice->species;
        member[3] = choice->form;
        member[4] = choice->stone;
    }
    return 1;
}
