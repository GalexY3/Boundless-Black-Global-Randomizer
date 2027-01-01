// New model: only inspect a proposed, discretionary voluntary switch.
// It cannot change a forced replacement or the 16-action battle memory.
// Rival inputs are the revealed attack catalogue and public boost stages.
// Actual rival ability, spread, type/species under Illusion, item, move slots,
// next action and PP are never inputs. EFFECT() is applied to our Pokémon.
#ifndef RETO59
#define RETO59 0
#endif
#if RETO59
typedef signed char S59;
#if defined(SHOWDOWN_TEST)
static S59 datos59[13];
static int recolectar59,resultado59;
#endif
static int cap59(int x){return x>16?16:x<0?0:x;}
static __attribute__((noinline)) int peligro59(P own,P foe, Seen *seen){
    int strongest=0,ab=ownAbility(own);
    for(int k=0;k<4&&seen->moves[k];k++){
        u16 m=seen->moves[k];int cat=moveKind(m),power=PARAM(m,3),type=PARAM(m,0);
        if(!cat||power<20||type<0||type>=18||entryOnly(m)||reactive(m)||inList(m,delayed)||immune(type,ab))continue;
        int e=EFFECT(type,own);if(e<=0||e>5)continue;
        int s=stage(foe,cat==2?0xfe:0xfc)-6;
        int risk=(power*(2*e-1)*(s>=0?2+s:1))>>7;
        if(PARAM(m,6)>0)risk+=2;
        if(risk>strongest)strongest=risk;
    }
    return cap59(strongest);
}
static __attribute__((noinline)) int riesgoEntrada59(P flow,u32 self,P a,P b,P c,Seen *seen,int stay){
    if(!seen->moves[0])return 0;
    u32 ca=HP(a),cb=HP(c),mb=maxHP(c),fee=entryCost(flow,self,c,ownAbility(c));
    if(!mb||cb<=fee)return 0; // inherited guard already rejects a lethal entry
    int da=peligro59(a,b,seen),dc=peligro59(c,b,seen);
    if(!da&&!dc)return 0; // no useful observed attack, don't guess the set
    int atk=stage(b,0xfc)-6,spa=stage(b,0xfe)-6;
    int n=1;while(n<4&&seen->moves[n])n++;
    int own=ratio55(ca,maxHP(a)),after=ratio55(cb-fee,mb),loss=ratio55(fee,mb);
    S59 f[13]={own,after,loss,da,dc,
        (S59)(after-dc),(S59)(own-da), (S59)(atk>spa?atk:spa),(S59)(stage(b,0x100)-6),
        (S59)n,(S59)(dc-da),(S59)ratio55(HP(b),maxHP(b)),(S59)(stay*8)};
#if RETO59==1
#ifdef SHOWDOWN_TEST
    for(int i=0;i<13;i++)datos59[i]=f[i];
    resultado59=1+4*stay;return recolectar59;
#else
    return 0;
#endif
#else
#include "pesos59.h"
    if(!stay){
        if(!VETO_ENABLED59||f[0]<MIN_OWN59||f[5]>MAX_ENTRY_MARGIN59||f[10]<MIN_EXTRA_RISK59)return 0;
    }else if(!RESTORE_ENABLED59||f[5]<MIN_ENTRY_MARGIN59||f[10]>MAX_EXTRA_RISK59||f[2]>MAX_FEE59)return 0;
    int y=BIAS59;
    for(int i=0;i<13;i++)y+=W59[i]*f[i];
    int veto=y>THRESHOLD59;
#ifdef SHOWDOWN_TEST
    for(int i=0;i<13;i++)datos59[i]=f[i];
    resultado59=1+2*veto+4*stay;
#endif
    return veto;
#endif
}
#endif
