typedef unsigned short u16;
typedef unsigned int u32;

typedef struct {
    u16 count;
    u16 items[];
} ItemPool;

u32 RerollMachineReward(void *vm, const void *environment) {
    u16 *destination = ((u16 *(*)(void *, const void *))0x021548e9)(vm, environment);
    u16 item = ((u32 (*)(void *, const void *))0x02154911)(vm, environment);
    const unsigned char *subwork = *(const unsigned char *const *)((const unsigned char *)environment + 0x20);
    const unsigned char *gameData = *(const unsigned char *const *)(subwork + 8);
    const void *bag = *(const void *const *)(gameData + 0x190);
    if (((u16 (*)(const void *, u16, u32))0x02008539)(bag, item, 0)) {
        const ItemPool *pool = (const ItemPool *)0xdefacade;
        const u32 index = ((u32 (*)(u32))0x02005749)(pool->count);
        item = pool->items[index];
    }
    *destination = item;
    return 0;
}
