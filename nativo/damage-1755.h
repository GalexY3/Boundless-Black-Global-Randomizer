// Included from challenge.c after the public battle/condition helpers.
#if D55_ENABLED
typedef struct { u16 d; signed char tier; } Hit55;
typedef struct { signed short value; u8 moves, viable; } Plan55;
#ifndef SIX_TEST
#define D55_MON(field,n) F(0x219d188,P,P,u8)((field),(n))
#endif

// Sixteen ratio buckets without division or an unbounded loop.
// Saturates at 1.0; the integer shift also works on ARM946 Thumb.
static __attribute__((noinline)) u32 ratio55(u32 n,u32 d){
    if(n>=d)return 16;
    u32 q=0;n<<=4;
    for(u32 t=8;t;t>>=1){
        u32 k=t*d;
        if(n>=k){n-=k;q|=t;}
    }
    return q;
}
static __attribute__((noinline)) int sameOrBefore55(int enemyTier,int ourTier,int fast){
    return enemyTier>ourTier||(enemyTier==ourTier&&!fast);
}
static __attribute__((noinline)) int nonFatal55(u32 first,u32 next,u32 life){
    u32 total=first+next;
    if(total>=life)return 0;
    // RISK=0 uses minimum incoming rolls; 1 budgets a high roll; 2
    // budgets high rolls and gives less credit to decisions at the margin.
    if(D55_RISK&&total*6>=life*5)return D55_RISK==2?4:8;
    return 16;
}
static __attribute__((noinline)) int ko55(u32 hit,u32 hp){
    if(hit>=hp)return 4;
    if(!D55_DAMAGE)return 0;
    // A minimum roll gives only an approximate upper band. Do not call
    // it a guaranteed knock-out. These are ranks, not true probabilities.
    u32 x=hit*100;
    if(x>=hp*95)return 3;
    if(x>=hp*90)return 2;
    return x>=hp*85?1:0;
}
static __attribute__((noinline)) int activeFainted55(P *client){
#ifdef SHOWDOWN_TEST
    (void)client;
    return data[activeId][13]==0;
#elif defined(SIX_TEST)
    (void)client;
    return us&&!HP(us);
#else
    P active=D55_MON(client[1],1);
    return !active||!HP(active);
#endif
}
// switchTurn is a deliberate change. reserve also distinguishes the first
// turn on the field from a current active with restricted/locked move slots.
static __attribute__((noinline)) Plan55 attackPlan55(P flow,P c,P b,Seen *seen,History *h,
                                                    const u8 *usable,u32 life,int switchTurn){
    Plan55 plan={.value=-96};
    if(!life||!HP(b))return plan;
    u32 hp=HP(b), own=ownAbility(c), worst=0, blind=0;
    Hit55 replies[4];
    int num=0,solid=0,fast=currentSpeed(c)>currentSpeed(b);
    u32 cover=own;
    if(seen->ability==104||seen->ability==163||seen->ability==164)cover=0;
    for(;num<4&&seen->moves[num];num++){
        u16 m=seen->moves[num];
        u32 d=0;
        if(seenAttack(c,b,m,seen)&&!immune(PARAM(m,0),cover)){
            d=damage(flow,b,c,m);
            if(d)solid++;
        }
        replies[num]=(Hit55){(u16)(d>65535?65535:d),tierOf(m)};
        if(d>worst)worst=d;
    }
    // A small fading uncertainty budget is not a guessed move from the
    // opponent's set. Include it only when not assured of going first.
    if(D55_BLIND&&num<4)
        blind=(maxHP(c)*(4-num))>>(D55_BLIND==1?4:3);
    if(blind>worst)worst=blind;
    u32 upfront=switchTurn?worst:0;
    if(switchTurn&&D55_SHELTER&&h&&h->confidence>=18&&!h->pivot&&h->forecast&&guardMove(h->forecast))
        upfront>>=1;
    int high=-96,next=-96,topType=-1,nextType=-1,ready=0,hits=0;
    for(int j=0;j<4;j++){
        u16 m=MOVE(c,j);
        if(!m||(usable&&!usable[j])||!PP(c,j)||!moveKind(m))continue;
        if(!effectiveMove(c,b,m,usable?h:0,seen))continue;
        plan.moves++;
        u32 type=PARAM(m,0);
        if(type<18&&immune(type,seen->ability)&&own!=104&&own!=163&&own!=164)continue;
        u32 harm=damage(flow,c,b,m);
        int noFinish=(m==206||m==610);
        if(noFinish&&harm>=hp)harm=hp-1;
        if(!harm)continue;
        hits++;
        int accuracy=PARAM(m,4);
        if(!accuracy||accuracy>100||own==99||seen->ability==99)accuracy=100;
        else{
            int deficit=stage(b,0x102)-stage(c,0x101);
            if(deficit>0){
                static const u8 factor[]={192,153,128,109,96,85};
                accuracy=(accuracy*factor[deficit>=6?5:deficit-1])>>8;
            }
        }
        int tier=tierOf(m),delayed=needsCharge(m,c),conditional=reactive(m);
        if(conditional)accuracy>>=1;
        // A reserve has one extra exposed phase for a normal change. Inside
        // the first action, only seen moves ordered first can stop it.
        u32 before=(tier<=0&&!fast)?blind:0;
        for(int k=0;k<num;k++)
            if(replies[k].d>before&&sameOrBefore55(replies[k].tier,tier,fast))before=replies[k].d;
        if(delayed)before+=worst;
        int survival=nonFatal55(upfront,before,life);
        if(survival)ready=1;
        int ko=noFinish?0:ko55(harm,hp);
        int clean=!conditional&&!delayed&&accuracy==100&&ko==4&&survival==16;
        // A chipped but still alive target can reply even if it is slower.
        // Count that risk once, not as yet another pre-action attack.
        u32 replied=(clean?before:worst>before?worst:before)+upfront;
        int durability=(16-ratio55(replied,life))*2;
        int value= (int)((ratio55(harm,hp)*accuracy*survival)>>7)
                    + ((ko*accuracy*survival)>>6) + durability
                    - (int)(ratio55(upfront,life)*2);
        if(D55_DAMAGE==2&&harm<hp)value+=(int)(ratio55(harm+(harm>>3),hp)*survival>>4);
        if(!survival)value=-64+(int)(ratio55(life,maxHP(c))*2)-(upfront>=life?16:0);
        if(conditional&&D55_RISK==2)value-=10;
        if(value>high){
            if(topType!=(int)type){next=high;nextType=topType;}
            high=value;topType=type;
        }else if(type!=(u32)topType&&(value>next||nextType<0)){
            next=value;nextType=type;
        }
    }
    if(!hits)high=-80+(int)ratio55(life,maxHP(c));
    if(D55_FALLBACK&&next>0)
        high+=next>>(D55_FALLBACK==1?4:3);
    // Keep durability meaningful when the opponent's attacks are unknown.
    high+=(int)(ratio55(life,maxHP(c))*(D55_RISK?2:1));
    if(solid&&worst*3>=life&&D55_RISK>=2)high-=9;
    plan.value=high;
    plan.viable=ready;
#ifdef SHOWDOWN_TEST
    M(c)[62]=plan.moves;
    M(c)[63]=(u32)(plan.value+128);
#endif
    return plan;
}
#include "competitiva.h"
#include "../entradas/entrada59.h"
static __attribute__((noinline)) int defensive55(P *client,P flow,P a,P b, Seen *seen,History *h,
                     const u8 *usable, u8 *slots,u32 n,u8 *pick,u32 self,u32 index,u16 turn,int urgent,int original){
    Plan55 own=attackPlan55(flow,a,b,seen,h,usable,HP(a),0);
    int highest=own.value+D55_MARGIN,baseValue=-255,baseViable=0;
    u8 base=original?*pick:255;
    int changed=0;
    for(u32 i=0;i<n;i++){
        u32 j=slots[i];
        if(F(0x21b4dc4,int,P,u32)(client,j))continue;
        P c=F(0x219d4f4,P,P,u32)(client[0x120/4],j);
        if(!c||!HP(c))continue;
        if(seen->lastOut==1+ID(c))continue;
        if(MEMORY->switched[index]==1+ID(c)&&(u16)(turn-MEMORY->switchedAt[index])<=2&&!urgent)continue;
        u32 cost=entryCost(flow,self,c,ownAbility(c));
        if(cost>=HP(c))continue;
        Plan55 p=attackPlan55(flow,c,b,seen,h,0,HP(c)-cost,1);
        int benefit=p.value-(int)(ratio55(cost,maxHP(c))*2);
        if(base==j){baseViable=p.viable;baseValue=benefit;}
        if(p.viable&&benefit>highest){highest=benefit;*pick=j;changed=1;}
    }
    if(original&&baseViable){
        int retain=D55_DEFENSIVE==3||highest<baseValue+D55_MARGIN;
        if(D55_DEFENSIVE==5&&baseValue+D55_MARGIN<own.value&&!changed)return 0;
        if(retain||!changed){*pick=base;changed=1;}
    }
#if RETO57
    // Both alternatives come from the same viable proposal. Confirm the
    // chosen switch before writing a switch into the existing history.
    if(changed&&!urgent&&(original&2)&&own.viable){
        P c=F(0x219d4f4,P,P,u32)(client[0x120/4],*pick);
        int stay=c&&veto57(flow,self,a,b,c,usable,seen,h);
#if RETO59
        if(c&&riesgoEntrada59(flow,self,a,b,c,seen,stay))stay=!stay;
#endif
        if(stay)return 0;
    }
#endif
    if(changed){
        seen->lastOut=1+ID(a);
        MEMORY->switchedAt[index]=turn;
        MEMORY->switched[index]=1+ID(a);
    }
    return changed;
}
#endif

