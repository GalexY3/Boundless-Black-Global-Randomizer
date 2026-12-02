/* Capture radar for Boundless Black 2's local Xtransceiver (overlay 259).
 * Linked at the end of the original overlay. Engine addresses and displaced
 * instructions are checked in the ROM editor before installing this payload.
 */
typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;
typedef unsigned short char16_t;

#define ENGINE(addr, result, ...) ((result (*)(__VA_ARGS__))((addr) | 1u))
#define RGB(r,g,b) ((r) | ((g) << 5) | ((b) << 10))
#define LABEL(text) u##text u"\xffff"

#define CreateWindow     ENGINE(0x020480c0, void *, u8,u8,u8,u8,u8,u8,int)
#define FreeWindow       ENGINE(0x02048210, void, void *)
#define FlushTiles       ENGINE(0x02048244, void, void *)
#define FlushMap         ENGINE(0x0204826c, void, void *)
#define ClearMap         ENGINE(0x020484b4, void, void *)
#define WindowBitmap     ENGINE(0x020484f4, void *, void *)
#define SetBGEnabled     ENGINE(0x02044c98, void, u8,int)
#define RedrawBG         ENGINE(0x02045b7c, void, int)
#define FillBitmap       ENGINE(0x0204713c, void, void *,u8)
#define FillRect         ENGINE(0x020470f8, void, void *,short,short,u16,u16,u8)
#define CreateString     ENGINE(0x02048530, void *, u32,u16)
#define FreeString       ENGINE(0x02048564, void, void *)
#define LoadString       ENGINE(0x02048614, void, void *,const u16 *)
#define CharCount        ENGINE(0x020485f8, u32, const void *)
#define CreateWordSet    ENGINE(0x020241e4, void *, u32,u32,u16)
#define FreeWordSet      ENGINE(0x02024274, void, void *)
#define LoadPlaceName    ENGINE(0x02024700, void, void *,u32,u32)
#define FormatString     ENGINE(0x02024920, void, void *,void *,const void *)
#define TextWidth        ENGINE(0x02022888, u32, const void *,void *,u16)
#define DrawText         ENGINE(0x02021d28, void, void *,short,short,const void *,void *,u16)
#define GetSaveControl   ENGINE(0x02017934, void *, void *)
#define GetPlayerState   ENGINE(0x020171f4, void *, void *)
#define GetZone           ENGINE(0x02017544, u16, void *)
#define GetPlaceID        ENGINE(0x02018c80, u16, u16)
#define GetEncounterID    ENGINE(0x02018d10, u16, u16)
#define GetCaptureBits    ENGINE(0x02017a0c, const u8 *, void *)
#define TutorialDone      ENGINE(0x0223224c, int, void *)
#define GetFont           ENGINE(0x0219b84c, void *, void *)
#define InitContacts      ENGINE(0x0219d7c4, void, void *,const void *,u16)
#define FreeContacts      ENGINE(0x0219d89c, void, void *)

enum { CARD_BG = 0, CARD_PALETTE = 10, CARD_WIDTH = 224 };
enum { NAVY = 1, HEADER, BORDER, AQUA, WHITE, MUTED, GOLD, CORAL, INSET, GREEN };
static const u16 palette[16] = {
    0, RGB(3,6,9), RGB(4,9,13), RGB(7,14,18), RGB(10,30,27), RGB(29,31,31),
    RGB(17,23,26), RGB(31,23,9), RGB(31,14,16), RGB(6,12,16), RGB(13,31,17)
};
static const u16 placeField[] = { 0xf000, 0x0101, 1, 0, 0xffff };
static const u16 noPlace[] = LABEL("Ubicación actual");
static void *gameData;
static void *window;
static u16 savedPalette[16];
static int backgroundWasEnabled;
static u16 savedBlend;
/* Pointer to the existing validated wipe-record reader. Filled by the editor. */
const u8 *(*volatile captureRadarWipeRecord)(void *) = (void *)0xdeadbeef;

static volatile u16 *paletteSlot(void) {
    return (volatile u16 *)(0x05000000u + CARD_PALETTE * 32u);
}

static void drawLine(void *bitmap, void *str, void *font, const u16 *text, int y, int color) {
    if (text) LoadString(str, text);
    u32 width = TextWidth(str, font, 0);
    if (width > CARD_WIDTH - 16) {
        LoadString(str, noPlace);
        width = TextWidth(str, font, 0);
    }
    DrawText(bitmap, (CARD_WIDTH - width) / 2, y, str, font, (color << 10) | (NAVY << 5));
}

void *captureRadarRememberGame(void *game) {
    gameData = game;
    return GetSaveControl(game);
}

void captureRadarInit(void *list, const void *select, u16 heap) {
    InitContacts(list, select, heap);
    if (!gameData || window) return;

    void *message = *(void *const *)((const u8 *)select + 0x18);
    void *font = GetFont(message);
    u16 zone = GetZone(GetPlayerState(gameData));
    u16 place = GetPlaceID(zone);
    const u16 *status;
    const u16 *detail;
    int accent;
    u16 rescueText[] = u"Quedan 0 capturas extra\xffff";
    if (TutorialDone(gameData) <= 0) {
        status = LABEL("RADAR EN ESPERA");
        detail = LABEL("Se activa tras el tutorial de Bel");
        accent = MUTED;
    } else if (place >= 1024 || GetEncounterID(zone) == 0x1fff) {
        status = LABEL("SIN ENCUENTROS");
        detail = LABEL("Aquí no hay Pokémon salvajes");
        accent = MUTED;
    } else {
        const u8 *wipe = captureRadarWipeRecord(gameData);
        const u8 *bits = GetCaptureBits(gameData);
        if (wipe && wipe[4] > 0 && wipe[4] <= 5) {
            rescueText[7] = '0' + wipe[4];
            status = LABEL("RESCATE ACTIVO");
            detail = rescueText;
            accent = GOLD;
        } else if (bits[(place >> 3) + 4] & (1u << (place & 7))) {
            status = LABEL("CAPTURA GASTADA");
            detail = LABEL("Excepción para Pokémon shiny");
            accent = CORAL;
        } else {
            status = LABEL("CAPTURA DISPONIBLE");
            detail = LABEL("Primer encuentro válido");
            accent = GREEN;
        }
    }

    window = CreateWindow(CARD_BG, 2, 5, CARD_WIDTH / 8, 14, CARD_PALETTE, 1);
    if (!window) return;
    volatile u16 *slot = paletteSlot();
    for (int i = 0; i < 16; ++i) {
        savedPalette[i] = slot[i];
        slot[i] = palette[i];
    }

    void *bitmap = WindowBitmap(window);
    FillBitmap(bitmap, NAVY);
    FillRect(bitmap, 0, 0, CARD_WIDTH, 24, HEADER);
    FillRect(bitmap, 0, 0, CARD_WIDTH, 2, AQUA);
    FillRect(bitmap, 0, 24, CARD_WIDTH, 1, BORDER);
    FillRect(bitmap, 0, 111, CARD_WIDTH, 1, BORDER);
    FillRect(bitmap, 0, 24, 1, 87, BORDER);
    FillRect(bitmap, CARD_WIDTH - 1, 24, 1, 87, BORDER);
    FillRect(bitmap, 10, 52, CARD_WIDTH - 20, 26, INSET);
    FillRect(bitmap, 10, 52, 3, 26, accent);
    FillRect(bitmap, 14, 11, 3, 3, AQUA);
    FillRect(bitmap, 20, 11, 3, 3, BORDER);
    FillRect(bitmap, 26, 11, 3, 3, BORDER);

    void *str = CreateString(96, heap);
    void *format = CreateString(8, heap);
    drawLine(bitmap, str, font, LABEL("RADAR NUZLOCKE"), 7, AQUA);
    void *wordSet = CreateWordSet(1, 64, heap);
    if (place < 1024) LoadPlaceName(wordSet, 0, place);
    LoadString(format, placeField);
    FormatString(wordSet, str, format);
    FreeWordSet(wordSet);
    drawLine(bitmap, str, font, CharCount(str) ? (const u16 *)0 : noPlace, 31, WHITE);
    drawLine(bitmap, str, font, status, 58, accent);
    drawLine(bitmap, str, font, detail, 86, MUTED);
    FreeString(format);
    FreeString(str);
    FlushTiles(window);
    FlushMap(window);
    RedrawBG(CARD_BG);
    backgroundWasEnabled = (*(volatile u32 *)0x04000000 >> 8) & 1;
    volatile u16 *blend = (volatile u16 *)0x04000050;
    savedBlend = *blend;
    *blend = 0;
    SetBGEnabled(CARD_BG, 1);
}

void captureRadarFree(void *list) {
    if (window) {
        ClearMap(window);
        FreeWindow(window);
        window = (void *)0;
        RedrawBG(CARD_BG);
        SetBGEnabled(CARD_BG, backgroundWasEnabled);
        *(volatile u16 *)0x04000050 = savedBlend;
        volatile u16 *slot = paletteSlot();
        for (int i = 0; i < 16; ++i) slot[i] = savedPalette[i];
    }
    gameData = (void *)0;
    FreeContacts(list);
}
