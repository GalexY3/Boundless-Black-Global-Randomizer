// Zig wasm32 build, no ARM patch or ROM required.
#define SIX_TEST
#define SHOWDOWN_TEST
#include "challenge.c"
#define EXPORT __attribute__((visibility("default")))
EXPORT int protocol(void){return 3;}
#if RETO51_PRECISION
EXPORT int effectiveAccuracyProtocol(void){return 1;}
#endif
EXPORT P address(int id){
    P tables[]={data,(P)params,(P)damageTable,(P)layers,(P)chart,(P)benchDamage,(P)berries};
    return tables[id];
}
EXPORT void resetBattle(void){
    __builtin_memset(roster,0,sizeof roster);
    __builtin_memset(&memory,0,sizeof memory);
}
static void explain(int *a,int foe){
#ifdef RETO50
    History *h=&memory.lane[0];
    a[52]=h->forecast;a[53]=h->confidence;a[54]=h->miss;
    if(foe>=0&&foe<12){
        Pattern *p=&h->mon[foe];
        a[55]=p->count;a[56]=p->calledBluff;a[57]=p->contexts;
    }
    a[58]=h->lastContext;
#endif
}
EXPORT int decide(int actor,int foe,int now,int rng,int forced,int trapped){
    activeId=actor;engineTurn=now;roll=rng;count=0;
    int *a=data[actor],*b=data[foe];
    for(int i=50;i<62;i++)a[i]=0;
    engineShown=b[17];
    for(int i=12;i<18;i++)if(i!=actor&&data[i][13]>0)bench[count++]=i-12;
    if(forced){
        if(!count)return -1;
        replacements(0,bench,count,b);
        return 12+bench[0];
    }
    u8 slot=255;
    if(!trapped&&switchChoice(0,a,b,&slot)){a[50]=memory.lane[0].pivot;explain(a,foe);return 12+slot;}
    AI ai={.self=a,.target=b,.selfPos=1,.type=1};
    for(int i=0;i<4;i++)ai.initial[i]=ai.score[i]=a[28+i];
    rankMoves(&ai);
    for(int i=0;i<4;i++)a[42+i]=ai.score[i];
    a[50]=memory.lane[0].pivot;
    a[51]=memory.lane[0].predicted;
    explain(a,foe);
    int best=-1;
    for(int i=0;i<4;i++)if(ai.initial[i]>0&&ai.score[i]>0&&(best<0||ai.score[i]>ai.score[best]))best=i;
    return best;
}
