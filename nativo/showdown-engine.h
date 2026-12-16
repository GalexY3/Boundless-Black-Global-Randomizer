// Host-only input shared with test-showdown.cjs. Type-pair handles are
// independent of combatant slots so a switch cannot rewrite past reads.
static u32 roll,engineTurn;
static int data[18][64];
static volatile int params[1100][28],damageTable[2][1100],layers[2][9];
// Each reserve has its own outbound and inbound damage estimates. Keeping
// the two original rows for the active pair preserves diagnostics.
static volatile int benchDamage[6][2][1100],berries[4096];
static int activeId;
static u8 bench[6],count;
#define M(x) ((volatile int*)(x))
#define F(x,t,...) sim##x
#define sim0x21bb1b4(x,k) ((u32)M(x)[k])
#define sim0x2021280(m,k) params[m][k]
#define sim0x21bacc0(x,i) M(x)[20+(i)]
#define sim0x21bad84(x,i) M(x)[24+(i)]
#define sim0x21bbfa8(x) M(x)[3]
#define sim0x21bac40(x) M(x)[0]
static int effectiveness(u32 type,u32 pair);
#define sim0x21bd1b0(t,p) effectiveness(t,p)
#define sim0x21baffc(x) (M(x)[1]+32*M(x)[2])
#define sim0x21abe10(f,p,k) layers[(p)&1][k]
static u32 estimateDamage(int x,int y,int m){
    int own=x>=12?x:y;
    if(own<12||own>=18||m<1||m>=1100)return 0;
    return own==activeId?damageTable[x>=12][m]:benchDamage[own-12][x>=12][m];
}
#define sim0x21ab954(f,x,y,m,r,q) estimateDamage(x,y,m)
#define sim0x21bac44(x) M(x)[4]
#define sim0x21bbfb0(x) params[M(x)[3]][0]
#define sim0x21bbfc4(x) 0
#define sim0x21819fc(...) ((P)0)
#define sim0x21e04ec(...) engineShown
#define sim0x21abc78(...) engineTurn
#define sim0x21ab834(f,i) data[i]
#define sim0x21bb340(x) M(x)[5]
#define sim0x21bbaa8(x) M(x)[6]
#define sim0x21bbac4(x,k) ((M(x)[7]>>(k))&1)
#define sim0x21bc1ac(x,k) M(x)[8]
#define sim0x21bbf40(x) M(x)[9]
#define sim0x21bace0(x,i) ((M(x)[10]>>(i))&1)
#define sim0x2026bf4(item) ((item)<4096&&berries[item])
#define sim0x21d59b0() data[activeId][11]
#define sim0x21bafa8(x,t1,t2) (*(t1)=M(x)[1],*(t2)=M(x)[2])
#define sim0x219bed4(...) 1
#define sim0x21b5514(...) 0
#define sim0x219e158(...) ((P)0)
#define sim0x219bd80(...) 0
#define sim0x219c5f8(...) 0
static void usableMoves(P x,u8 *out){for(int i=0;i<4;i++)out[i]=M(x)[28+i]>0;}
#define sim0x21b4a24(x,y,z) usableMoves(y,z)
#define sim0x219d188(...) ((P)0)
#define sim0x21b5880(x,y,z,q) M(y)[39]
static int slotsFor(u8 *out){for(int i=0;i<count;i++)out[i]=bench[i];return count;}
#define sim0x21b5bec(x,y) slotsFor(y)
#define sim0x21b4dc4(...) 0
#define sim0x219d4f4(x,y) data[12+(y)]
#define sim0x21b5c4c(...) ((void)0)
#define simgentle(x) __builtin_trap()
static int engineShown;
static volatile int chart[18][19];
static int effectiveness(u32 t,u32 pair){
    if(t>=18)return 3;
    int a=chart[t][pair%32],b=chart[t][pair/32];
    return a&&b?a+b-3:0;
}
