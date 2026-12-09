typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;
typedef signed int s32;

typedef struct {
    u32 currentMove;
    s32 score[4];
    u8 pad14[0x80];
    u8 attackerPosition;
    u8 defenderPosition;
    u8 pad96[6];
    u32 battleType;
    u8 padA0[0x1c];
    void *attacker;
    void *defender;
} RivalAI;

_Static_assert(__builtin_offsetof(RivalAI, attacker) == 0xbc, "TrainerAIContext attacker");
_Static_assert(__builtin_offsetof(RivalAI, battleType) == 0x9c, "TrainerAIContext battle type");

#define MOVE_PARAM ((s32 (*)(u16,u32))0x02021281)
#define PARTY_GET ((u32 (*)(void *,u32,void *))0x0201ccf9)
#define PARTY_SET ((void (*)(void *,u32,u32))0x0201cd1d)
#define PARTY_COUNT ((u32 (*)(void *))0x0201fdf9)
#define PARTY_MEMBER ((void *(*)(void *,u32))0x0201ff09)
#define BATTLE_MOVE ((u16 (*)(void *,u32))0x021bacc1)
#define BATTLE_MOVE_PP ((u16 (*)(void *,u32))0x021bad85)
#define PREVIOUS_MOVE ((u16 (*)(void *))0x021bbfa9)
#define BATTLE_STATUS ((u32 (*)(void *))0x021bbaa9)
#define CHECK_CONDITION ((u32 (*)(void *,u32))0x021bbac5)

static __attribute__((noinline)) int qualifies(u16 move) {
    return move && MOVE_PARAM(move,2) && MOVE_PARAM(move,3)>=60;
}

static __attribute__((noinline)) int contains(const u16 *moves,u16 move) {
    for(u32 i=0;i<4;i++)if(moves[i]==move)return 1;
    return 0;
}

static __attribute__((noinline)) void fillMoves(void *mon,const u16 (*fallback)[2]) {
    u16 moves[4]={0};
    u8 replaceable=0,empty=0,count=0;
    for(u32 j=0;j<4;j++){
        u16 move=(u16)PARTY_GET(mon,0x36+j,0);
        if(qualifies(move)&&!contains(moves,move))count++;
        else if(move!=144)replaceable|=(u8)(1u<<j);
        if(!move)empty|=(u8)(1u<<j);
        moves[j]=move;
    }
    if(count>=2)return;
    u32 special=PARTY_GET(mon,0xa5,0)>PARTY_GET(mon,0xa2,0);
    for(;count<2 && replaceable;count++){
        u32 slot=0;
        if(empty){while(!(empty&(1u<<slot)))slot++;}
        else{
            slot=3;
            while(!(replaceable&(1u<<slot)))slot--;
        }
        u32 type=PARTY_GET(mon,0xae + count,0);
        if(type>=18)type=0;
        u16 move=fallback[type][special];
        if(contains(moves,move))move=fallback[type][special^1];
        if(contains(moves,move))move=161;
        if(contains(moves,move))move=34;
        PARTY_SET(mon,0x36+slot,move);
        PARTY_SET(mon,0x3e + slot,0);
        PARTY_SET(mon,0x3a+slot,(u32)MOVE_PARAM(move,5));
        moves[slot]=move;
        replaceable&=(u8)~(1u<<slot);
        empty&=(u8)~(1u<<slot);
    }
}

__attribute__((used)) void RivalFillParty(void *party,const u8 *setup,u32 clientOffset,const u16 (*fallback)[2]) {
    if(!(clientOffset&4) || setup[0x98]<4)return;
    u32 size=PARTY_COUNT(party);
    for(u32 i=0;i<size;i++)fillMoves(PARTY_MEMBER(party,i),fallback);
}

__attribute__((used)) void RivalScoreMoves(RivalAI *ai) {
    if(ai->battleType!=1 || !(ai->attackerPosition&1) || (ai->defenderPosition&1))return;
    u16 moves[4];
    u32 available=0,damage=0;
    for(u32 i=0;i<4;i++){
        u16 move=BATTLE_MOVE(ai->attacker,i);
        moves[i]=move;
        if(ai->score[i]<=0 || !move || !BATTLE_MOVE_PP(ai->attacker,i))continue;
        available|=1u<<i;
        if(MOVE_PARAM(move,2))damage|=1u<<i;
    }
    if(!damage)return;
    u16 previous=PREVIOUS_MOVE(ai->attacker);
    int lastWasStatus=previous && !MOVE_PARAM(previous,2);
    for(u32 i=0;i<4;i++){
        if(!(available&(1u<<i)))continue;
        s32 score=ai->score[i];
        if(damage&(1u<<i))ai->score[i]=score+4;
        else{
            u32 condition=(u32)MOVE_PARAM(moves[i],11);
            s32 penalty=1;
            if(moves[i]==previous)penalty+=14;
            else if(lastWasStatus)penalty+=6;
            if((condition==6 && CHECK_CONDITION(ai->defender,6)) ||
               (condition>0 && condition<6 && BATTLE_STATUS(ai->defender)))penalty+=8;
            ai->score[i]=score>penalty?score-penalty:1;
        }
    }
}

/* The surrounding loader keeps the setup, party pointer and client offset
 * in r4, r5 and r6. Run its original seasonal update before touching moves. */
__attribute__((naked,used)) void RivalPartyHook(void) {
    __asm__ volatile(
        "push {r3,lr}\n"
        "ldr r3,=0x021649ed\n"
        "blx r3\n"
        "ldr r0,[r5]\n"
        "movs r1,r4\n"
        "movs r2,r6\n"
        "adr r3,1f\n"
        "bl RivalFillParty\n"
        "pop {r3,pc}\n"
        ".balign 4\n"
        "1: .short 29,129,280,396,17,403,398,188,523,414,157,246\n"
        ".short 404,324,421,247,442,430,7,481,127,352,402,202\n"
        ".short 9,351,428,60,8,62,337,406,242,399,583,605\n"
    );
}

/* Both move selectors keep TrainerAIContext in r5 at the score read. */
__attribute__((naked,used)) void RivalAIHook(void) {
    __asm__ volatile(
        "push {r2,r3,r4,lr}\n"
        "movs r0,r5\n"
        "bl RivalScoreMoves\n"
        "ldr r0,[r5,#4]\n"
        "movs r1,#0\n"
        "pop {r2,r3,r4,pc}\n"
    );
}
