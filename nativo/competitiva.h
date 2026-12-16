// Experimental only. Use no reads of the enemy's object, slots, stats, or
// pending choice. The teacher and the trained score consume the same bytes.
#ifndef RETO57
#define RETO57 0
#endif
#if RETO57
typedef signed char S57;
#ifdef SHOWDOWN_TEST
static int audit57;
extern __attribute__((import_module("env"),import_name("teach57"))) int teach57(const S57 *);
#endif
// q7-ish pressure proxy: not native damage. Avoid unsupported variable,
// self-KO, charge and reactive attacks; never turn a candidate into a new move.
static __attribute__((noinline)) int offence57(P x,P b,const u8 *usable,Seen *seen,History *h){
    int best=0;
    for(int i=0;i<4;i++){
        if((usable&&!usable[i])||!PP(x,i))continue;
        u16 m=MOVE(x,i);
        if(!m||m==120||m==153||!moveKind(m)||reactive(m)||needsCharge(m,x)||
           !effectiveMove(x,b,m,h,seen))continue;
        u32 t=PARAM(m,0),power=PARAM(m,3);
        if(t>=18||power<20||immune(t,seen->ability))continue;
        u32 effect=EFFECT(t,b);
        if(effect<1||effect>5)continue;
        int s=(power*(effect*2-1))>>6;
        if(tierOf(m)>0)s+=3;
        if(s>best)best=s;
    }
    return best>23?23:best;
}
#if RETO57==2
#include "competitiva-pesos.h"
static int linear57(const S57 *f){
    int score=WEIGHT57_B;
    for(int i=0;i<12;i++)score+=weight57[i]*f[i];
    return score>WEIGHT57_T;
}
#endif
static __attribute__((noinline)) int veto57(P flow,u32 self,P a,P b,P c,const u8 *usable,Seen *seen,History *h){
    if(!seen->moves[0]||!HP(a)||!HP(b)||!maxHP(a)||!maxHP(b)||!maxHP(c))return 0;
    u32 life=HP(c),fee=entryCost(flow,self,c,ownAbility(c));
    if(fee>=life)return 0;
    int aOff=offence57(a,b,usable,seen,h);
    if(!aOff)return 0;
    int cOff=offence57(c,b,0,seen,0);
    int ra=exposure(b,a),rc=exposure(b,c);
    int n=1;
    while(n<4&&seen->moves[n])n++;
    S57 f[12]={
        (S57)ratio55(HP(a),maxHP(a)), (S57)ratio55(life-fee,maxHP(c)),
        (S57)ratio55(HP(b),maxHP(b)), (S57)ratio55(fee,maxHP(c)),
        (S57)aOff,(S57)cOff,(S57)ra,(S57)rc,
        (S57)(stage(b,0xfc)-6),(S57)(stage(b,0xfe)-6),
        (S57)(stage(b,0x100)-6),(S57)n
    };
#ifdef SHOWDOWN_TEST
    if(RETO57==1)return teach57(f);
#endif
#if RETO57==2
    int veto=linear57(f);
#ifdef SHOWDOWN_TEST
    audit57=1+2*veto+4*(f[8]>0||f[9]>0||f[10]>0);
#endif
    return veto;
#else
    return 0;
#endif
}
#endif
