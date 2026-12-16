#ifndef DAMAGE_1755_SETTINGS
#define DAMAGE_1755_SETTINGS
// Defaults reproduce 1.7.53. Higher numbers are test profiles, not settings.
#ifdef D55_GRID
extern int damage55Params[8];
#define D55_FORCED damage55Params[0]
#define D55_DEFENSIVE damage55Params[1]
#define D55_DAMAGE damage55Params[2]
#define D55_FALLBACK damage55Params[3]
#define D55_RISK damage55Params[4]
#define D55_BLIND damage55Params[5]
#define D55_MARGIN damage55Params[6]
#define D55_SHELTER damage55Params[7]
#define D55_ENABLED 1
#else
#ifndef D55_FORCED
#define D55_FORCED 0
#endif
#ifndef D55_DEFENSIVE
#define D55_DEFENSIVE 0
#endif
#ifndef D55_DAMAGE
#define D55_DAMAGE 0
#endif
#ifndef D55_FALLBACK
#define D55_FALLBACK 0
#endif
#ifndef D55_RISK
#define D55_RISK 0
#endif
#ifndef D55_BLIND
#define D55_BLIND 0
#endif
#ifndef D55_MARGIN
#define D55_MARGIN 14
#endif
#ifndef D55_SHELTER
#define D55_SHELTER 0
#endif
#define D55_ENABLED (D55_FORCED || D55_DEFENSIVE)
#endif
#endif

