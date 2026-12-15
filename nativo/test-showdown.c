// Zig wasm32 build, no ARM patch or ROM required.
#define SIX_TEST
#define SHOWDOWN_TEST
#include "challenge.c"
#define EXPORT __attribute__((visibility("default")))
EXPORT P address(int id){
    P tables[]={data,(P)params,(P)damageTable,(P)layers,(P)chart};
    return tables[id];
}
EXPORT void resetBattle(void){
    __builtin_memset(roster,0,sizeof roster);
    __builtin_memset(&memory,0,sizeof memory);
}
EXPORT int decide(int actor,int foe,int now,int rng,int forced,int trapped){
    engineTurn=now;roll=rng;count=0;
    int *a=data[actor],*b=data[foe];
    a[50]=0;
    engineShown=b[17];
    for(int i=12;i<18;i++)if(i!=actor&&data[i][13]>0)bench[count++]=i-12;
    if(forced){
        if(!count)return -1;
        replacements(0,bench,count,b);
        return 12+bench[0];
    }
    u8 slot=255;
    if(!trapped&&switchChoice(0,a,b,&slot)){a[50]=memory.lane[0].pivot;return 12+slot;}
    AI ai={.self=a,.target=b,.selfPos=1,.type=1};
    for(int i=0;i<4;i++)ai.initial[i]=ai.score[i]=a[28+i];
    rankMoves(&ai);
    for(int i=0;i<4;i++)a[42+i]=ai.score[i];
    a[50]=memory.lane[0].pivot;
    int best=-1;
    for(int i=0;i<4;i++)if(ai.initial[i]>0&&(best<0||ai.score[i]>ai.score[best]))best=i;
    return best;
}
