typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;

#define FN(addr, result, ...) ((result (*)(__VA_ARGS__))((addr) | 1u))
#define RGB(r,g,b) ((r) | ((g) << 5) | ((b) << 10))
#define AT(type, ptr, off) (*(type *)((u8 *)(ptr) + (off)))

enum { HIDDEN, CAUGHT, OPEN, SHINY };

u32 CaptureGaugeStatus(void *module, void *mon) {
    u32 caught = FN(0x0219bf70, u32, void *, void *)(module, mon);
    void *setup = AT(void *, module, 0);
    if (AT(u32, setup, 0) || (AT(u32, setup, 0x9c) & (1u << 16))) return caught;
    void *pkm = FN(0x021bb064, void *, void *)(mon);
    if (!pkm) return caught;
    if (FN(0x0201cdac, u32, void *)(pkm)) return SHINY;
    const volatile u32 *context = (const volatile u32 *)0x02232160;
    if (!context[0] || context[2]) return caught;
    u32 species = FN(0x021bac44, u32, void *)(mon);
    void *dex = AT(void *, setup, 0x80);
    return FN(0x02232180, u32, u32, void *)(species, dex) ? caught : OPEN;
}

void CaptureGaugeDraw(void *gauge, void *entry) {
    void *actor = AT(void *, entry, 0);
    if (!actor) return;
    u32 proxy[9];
    FN(0x0204c40c, void, void *, u32 *)(actor, proxy);
    volatile u16 *dst = (volatile u16 *)(0x06400120u + proxy[1]);
    u32 status = AT(u8, entry, 0x6f);
    const u16 *src = (const u16 *)(AT(u8 *, gauge, 0x14) + (status ? 0x360 : 0x660));
    for (u32 i = 0; i < 16; ++i) {
        u16 word = src[i];
        if (status == OPEN || status == SHINY) {
            u16 color = 0;
            for (u32 shift = 0; shift < 16; shift += 4) {
                u32 pixel = (word >> shift) & 15;
                if (pixel == 7 || pixel == 8) pixel += status == OPEN ? -2 : 2;
                color |= pixel << shift;
            }
            word = color;
        }
        dst[i] = word;
    }
}

/* The C-Gear uploads palette slots 0 through 13 on its own every frame. */
enum { BG = 4, PAL = 14 };

typedef struct {
    void *window;
    u16 saved[6];
    u8 status;
} FieldIcon;

static volatile u16 *fieldPalette(void) {
    return (volatile u16 *)(0x05000400 + PAL * 32);
}

static void eraseIcon(void *subscreen) {
    FieldIcon *icon = AT(FieldIcon *, subscreen, 0x24);
    if (!icon) return;
    FN(0x020484b4, void, void *)(icon->window);
    FN(0x02048210, void, void *)(icon->window);
    FN(0x02045b7c, void, u32)(BG);
    for (u32 i = 1; i < 6; ++i) fieldPalette()[i] = icon->saved[i];
    FN(0x0203a24c, void, void *)(icon);
    AT(FieldIcon *, subscreen, 0x24) = (void *)0;
}

static void rect(void *bitmap, short x, short y, u16 w, u16 h, u8 color) {
    FN(0x020470f8, void, void *, short, short, u16, u16, u8)(bitmap, x, y, w, h, color);
}

static void updateIcon(void *subscreen) {
    void *field = AT(void *, subscreen, 0x14);
    void *gsys = FN(0x021804bc, void *, void *)(field);
    void *data = FN(0x02016ad8, void *, void *)(gsys);
    if (!data || FN(0x0223224c, int, void *)(data) <= 0 ||
        !(*(volatile u32 *)0x04001000 & (1u << 8))) {
        eraseIcon(subscreen);
        return;
    }
    u16 zone = FN(0x02017544, u16, void *)(FN(0x020171f4, void *, void *)(data));
    u16 place = FN(0x02018c80, u16, u16)(zone);
    if (place >= 1024 || FN(0x02018d10, u16, u16)(zone) == 0x1fff) {
        eraseIcon(subscreen);
        return;
    }
    const u8 *bits = FN(0x02017a0c, const u8 *, void *)(data);
    const u8 *rescue = ((const u8 *(*)(void *))0xcafebeef)(data);
    u8 status = bits[(place >> 3) + 4] & (1u << (place & 7)) ? CAUGHT : OPEN;
    if (rescue && rescue[4] && rescue[4] <= 5) status = OPEN;
    FieldIcon *icon = AT(FieldIcon *, subscreen, 0x24);
    if (!icon) {
        u16 heap = AT(u16, subscreen, 0xc);
        void *window = FN(0x020480c0, void *, u8, u8, u8, u8, u8, u8, u8)(BG, 29, 1, 2, 2, PAL, 1);
        if (!window) return;
        icon = FN(0x0203a1fc, void *, u16, u32, int, const char *, u16)
            (heap, sizeof(*icon), 1, (const char *)0x021d4e28, 1);
        if (!icon) {
            FN(0x02048210, void, void *)(window);
            return;
        }
        icon->window = window;
        for (u32 i = 1; i < 6; ++i) icon->saved[i] = fieldPalette()[i];
        AT(FieldIcon *, subscreen, 0x24) = icon;
    }
    if (icon->status == status) return;
    icon->status = status;
    volatile u16 *p = fieldPalette();
    p[1] = RGB(4, 6, 8);
    p[2] = status == OPEN ? RGB(6, 26, 13) : RGB(15, 17, 18);
    p[3] = status == OPEN ? RGB(17, 31, 20) : RGB(22, 23, 24);
    p[4] = RGB(24, 27, 28);
    p[5] = RGB(31, 31, 31);

    void *bitmap = FN(0x020484f4, void *, void *)(icon->window);
    FN(0x0204713c, void, void *, u8)(bitmap, 0);
    rect(bitmap, 5, 1, 6, 14, 1);
    rect(bitmap, 3, 2, 10, 12, 1);
    rect(bitmap, 2, 4, 12, 8, 1);
    rect(bitmap, 5, 2, 6, 5, 2);
    rect(bitmap, 3, 4, 10, 3, 2);
    rect(bitmap, 5, 3, 4, 1, 3);
    rect(bitmap, 3, 9, 10, 2, 4);
    rect(bitmap, 4, 11, 8, 2, 4);
    rect(bitmap, 6, 13, 4, 1, 4);
    rect(bitmap, 6, 6, 4, 4, 1);
    rect(bitmap, 7, 7, 2, 2, 5);
    FN(0x02048244, void, void *)(icon->window);
    FN(0x0204826c, void, void *)(icon->window);
    FN(0x02045b7c, void, u32)(BG);
}

void CaptureCGearUpdate(void *subscreen, u32 active) {
    void *gsys = FN(0x021804bc, void *, void *)(AT(void *, subscreen, 0x14));
    if (active && FN(0x02016bec, u32, void *)(gsys) && !FN(0x02016b34, u32, void *)(gsys)) {
        eraseIcon(subscreen);
    }
    FN(0x0219861c, void, void *, u32)(subscreen, active);
    updateIcon(subscreen);
}

void CaptureNoGearUpdate(void *subscreen, u32 active) {
    FN(0x021986d8, void, void *, u32)(subscreen, active);
    updateIcon(subscreen);
}

void CaptureCGearFree(void *subscreen) {
    eraseIcon(subscreen);
    FN(0x021985fc, void, void *)(subscreen);
}

void CaptureNoGearFree(void *subscreen) {
    eraseIcon(subscreen);
    FN(0x021986b8, void, void *)(subscreen);
}
