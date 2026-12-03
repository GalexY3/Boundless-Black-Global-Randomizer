typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;

#define CALL(address, result, ...) ((result (*)(__VA_ARGS__))((address) | 1u))
#define AT(type, pointer, offset) (*(type *)((u8 *)(pointer) + (offset)))
#define ENTRY __attribute__((used))

enum { RARE_CANDY = 50, MODE_ITEM = 5, STATE_SELECT = 2, WINDOW_WIDE = 3 };
enum { NO_BATCH, PICK_QUANTITY, APPLYING, LEVEL_SEQUENCE, EVOLVING, RESUME, BETWEEN };
enum { BUTTON_A = 1, BUTTON_B = 2, RIGHT = 16, LEFT = 32, UP = 64, DOWN = 128 };
enum { RESULT_REPLACE_LEVEL_MOVE = 5, RESULT_EVOLVE_LEVEL = 9 };

typedef struct {
    void *party;
    void *screen;
    u32 slot;
    u16 species;
    u16 form;
    u8 phase;
    u8 remaining;
    u8 quantity;
    u8 maximum;
    u8 before;
    u8 delay;
} CandyBatch;

// The installer binds the state to zeroed RAM in the ARM9 autoload section.
#define batch (*(CandyBatch *)0xdefac000u)

static void resetBatch(void) {
    batch.phase = NO_BATCH;
    batch.remaining = 0;
}

static void *partyParam(void *screen) { return AT(void *, screen, 0x28c); }
static void *message(void *screen) { return AT(void *, screen, 0x154); }
static void *selectedPokemon(void *screen) { return AT(void *, screen, 0x3c); }
static u32 level(void *pokemon) { return CALL(0x0201d460, u32, void *)(pokemon); }
static u32 pokemonParam(void *pokemon, u32 field) {
    return CALL(0x0201ccf8, u32, void *, u32, void *)(pokemon, field, (void *)0);
}

static int isCandySelection(void *param) {
    return AT(u32, param, 0x44) == MODE_ITEM && AT(u16, param, 0x54) == RARE_CANDY;
}

static unsigned available(void *screen, void *pokemon) {
    if (!pokemon || pokemonParam(pokemon, 0x4c)) return 0;
    const unsigned current = level(pokemon);
    const unsigned cap = CALL(0x02214118, u32, void)();
    const unsigned maximum = cap && cap < 100 ? cap : 100;
    const unsigned bag = CALL(0x0219e634, u16, void *, u16)(screen, RARE_CANDY);
    if (current < 1 || current >= maximum) return 0;
    const unsigned missing = maximum - current;
    return missing < bag ? missing : bag;
}

static void numberAt(u16 *out, unsigned count) {
    unsigned tens = 0;
    while (count >= 10) {
        count -= 10;
        ++tens;
    }
    out[0] = (u16)('0' + tens);
    out[1] = (u16)('0' + count);
}

static void drawPrompt(void *screen) {
    const int selecting = batch.phase == PICK_QUANTITY;
    // Patched to the two ROM-local UTF-16 templates by the installer.
    const u16 *source = ((const u16 *const *)0xdecade00u)[!selecting];
    u16 text[56];
    unsigned length = 0;
    while (source[length]) {
        text[length] = source[length];
        ++length;
    }
    text[length] = 0xffff;
    if (selecting) {
        numberAt(text + 11, batch.quantity);
        numberAt(text + 14, batch.maximum);
    } else {
        numberAt(text + 22, batch.remaining);
    }

    void *msg = message(screen);
    if (AT(u32, msg, 0) != WINDOW_WIDE) {
        CALL(0x0219f7fc, void, void *, void *)(screen, msg);
        CALL(0x0219f76c, void, void *, void *, u32)(screen, msg, WINDOW_WIDE);
    }
    void *str = CALL(0x02048530, void *, u32, u16)(length + 1, AT(u16, screen, 0));
    CALL(0x02048614, void, void *, const u16 *)(str, text);
    CALL(0x0219fa84, void, void *, void *)(screen, msg);
    void *queue = AT(void *, msg, 0x28);
    CALL(0x02021c44, void, void *)(queue);
    void *bitmap = CALL(0x020484f4, void *, void *)(AT(void *, msg, 4));
    CALL(0x02021c7c, void, void *, void *, u32, u32, void *, void *, u32)(
        queue, bitmap, 1, 1, str, AT(void *, screen, 0x13c), 0x440);
    AT(u32, msg, 0x24) = 1;
    CALL(0x02048564, void, void *)(str);
}

static void finishSelection(void *screen) {
    resetBatch();
    CALL(0x0219ddf4, void, void *)(screen);
}

static void applyOne(void *screen) {
    batch.screen = screen;
    batch.before = (u8)level(selectedPokemon(screen));
    batch.phase = APPLYING;
    CALL(0x0219f7fc, void, void *, void *)(screen, message(screen));
    CALL(0x0219b2cc, void, void *)(screen);
    // The native handler may reject the item before reaching its debit.
    if (batch.phase == APPLYING) resetBatch();
}

ENTRY void CandyPick(void *screen) {
    void *param = partyParam(screen);
    if (!isCandySelection(param) || AT(u8, param, 0x73) || AT(u32, screen, 0x30) >= 6) {
        CALL(0x0219b2cc, void, void *)(screen);
        return;
    }
    unsigned maximum = available(screen, selectedPokemon(screen));
    if (maximum < 2) {
        CALL(0x0219b2cc, void, void *)(screen);
        return;
    }

    batch.party = AT(void *, param, 0);
    batch.screen = screen;
    batch.slot = AT(u32, screen, 0x30);
    batch.phase = PICK_QUANTITY;
    batch.maximum = (u8)maximum;
    batch.quantity = 1;
    drawPrompt(screen);
}

ENTRY void CandySelectFrame(void *screen) {
    void *param = partyParam(screen);
    if (batch.phase == NO_BATCH || batch.phase == LEVEL_SEQUENCE || batch.phase == EVOLVING ||
        AT(u8, screen, 0x0c) != STATE_SELECT) {
        CALL(0x0219bb08, void, void *)(screen);
        return;
    }
    if (!isCandySelection(param) || AT(void *, param, 0) != batch.party) {
        resetBatch();
        CALL(0x0219bb08, void, void *)(screen);
        return;
    }
    if (AT(u8, param, 0x73)) {
        resetBatch();
        CALL(0x0219b2cc, void, void *)(screen);
        return;
    }
    if (batch.phase == RESUME) {
        AT(u32, screen, 0x30) = batch.slot;
        AT(u32, param, 0x4c) = batch.slot;
        AT(void *, screen, 0x3c) = CALL(0x0201ff08, void *, void *, u32)(batch.party, batch.slot);
        unsigned maximum = available(screen, selectedPokemon(screen));
        if (maximum == 0) {
            finishSelection(screen);
            return;
        }
        if (batch.remaining > maximum) batch.remaining = (u8)maximum;
        batch.screen = screen;
        batch.phase = BETWEEN;
        batch.delay = 36;
        drawPrompt(screen);
        return;
    }
    if (batch.screen != screen) {
        resetBatch();
        CALL(0x0219bb08, void, void *)(screen);
        return;
    }
    const u32 pressed = CALL(0x0203defc, u32, void)();
    if (pressed & BUTTON_B) {
        finishSelection(screen);
        return;
    }
    if (batch.phase == BETWEEN) {
        if ((pressed & BUTTON_A) || --batch.delay == 0) applyOne(screen);
        return;
    }
    if (pressed & BUTTON_A) {
        batch.remaining = batch.quantity;
        applyOne(screen);
        return;
    }
    const u32 typed = CALL(0x0203df44, u32, void)();
    int step = 0;
    if (typed & UP) step = 1;
    else if (typed & DOWN) step = -1;
    else if (typed & RIGHT) step = 10;
    else if (typed & LEFT) step = -10;
    if (step) {
        int next = batch.quantity + step;
        if (next < 1) next = 1;
        if (next > batch.maximum) next = batch.maximum;
        if (next != batch.quantity) {
            batch.quantity = (u8)next;
            drawPrompt(screen);
        }
    }
}

ENTRY void CandyDebit(void *screen, u16 item) {
    if (item != RARE_CANDY || batch.phase != APPLYING || batch.screen != screen) {
        CALL(0x0219e648, void, void *, u16)(screen, item);
        return;
    }
    if (level(selectedPokemon(screen)) == batch.before + 1u) {
        CALL(0x0219e648, void, void *, u16)(screen, item);
        if (--batch.remaining) {
            batch.phase = LEVEL_SEQUENCE;
            return;
        }
    }
    resetBatch();
}

ENTRY void CandyLevelDone(void *screen) {
    CALL(0x0219de18, void, void *)(screen);
    if (batch.phase == LEVEL_SEQUENCE && batch.party == AT(void *, partyParam(screen), 0)) {
        batch.phase = RESUME;
    }
}

ENTRY u32 CandyPartyResult(void *work, void *param) {
    if (batch.phase == LEVEL_SEQUENCE) {
        const u32 result = AT(u32, param, 0x50);
        if (AT(void *, param, 0) != batch.party || AT(u16, param, 0x54) != RARE_CANDY ||
            AT(u32, param, 0x4c) != batch.slot) {
            resetBatch();
        } else if (result == RESULT_EVOLVE_LEVEL) {
            void *pokemon = CALL(0x0201ff08, void *, void *, u32)(batch.party, batch.slot);
            batch.species = (u16)pokemonParam(pokemon, 5);
            batch.form = (u16)pokemonParam(pokemon, 0x6f);
            batch.phase = EVOLVING;
        } else if (result != RESULT_REPLACE_LEVEL_MOVE) {
            resetBatch();
        }
    } else {
        resetBatch();
    }
    return CALL(0x0215b9cc, u32, void *, void *)(work, param);
}

ENTRY u32 CandyEvolutionResult(void *work, void *param) {
    if (batch.phase == EVOLVING) {
        int evolved = 0;
        if (param && AT(void *, param, 4) == batch.party && AT(u8, param, 0x0a) == batch.slot) {
            void *pokemon = CALL(0x0201ff08, void *, void *, u32)(batch.party, batch.slot);
            evolved = pokemonParam(pokemon, 5) != batch.species || pokemonParam(pokemon, 0x6f) != batch.form;
        }
        if (evolved) batch.phase = RESUME;
        else resetBatch(); // The player stopped the demo. The level already gained is kept.
    }
    return CALL(0x0215c3a4, u32, void *, void *)(work, param);
}
