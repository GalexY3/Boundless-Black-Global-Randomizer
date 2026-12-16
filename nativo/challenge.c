// ARM946E-S Thumb. TrainerAIContext and BattleClient offsets for Boundless.
typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;
typedef void *P;
#if defined(SHOWDOWN_TEST)
#include "showdown-engine.h"
#elif defined(SIX_TEST)
#include "six-engine.h"
#else
#define F(x,t,...) ((t(*)(__VA_ARGS__))((x)|1))
#endif
#define STAT F(0x21bb1b4,u32,P,u32)
#ifndef SIX_TEST
// Thumb short calls share a single literal for each engine entry.
static __attribute__((noinline)) u32 statValue(P mon,u32 key){return STAT(mon,key);}
#undef STAT
#define STAT statValue
#endif
#define HP(m) STAT(m,13)
#ifndef SIX_TEST
static __attribute__((noinline)) u32 currentHP(P mon){return HP(mon);}
#undef HP
#define HP(m) currentHP(m)
#endif
#ifndef SIX_TEST
static __attribute__((noinline)) u32 maxHP(P mon){return STAT(mon,14);}
#else
#define maxHP(m) STAT(m,14)
#endif
#ifndef SIX_TEST
static __attribute__((noinline)) u32 currentSpeed(P mon){return STAT(mon,12);}
#else
#define currentSpeed(m) STAT(m,12)
#endif
#ifndef SIX_TEST
static __attribute__((noinline)) u32 ownAbility(P mon){return STAT(mon,17);}
#else
#define ownAbility(m) STAT(m,17)
#endif
static __attribute__((noinline)) u32 status(P mon){return F(0x21bbaa8,u32,P)(mon);}
static __attribute__((noinline)) u32 itemOf(P mon){return F(0x21bb340,u16,P)(mon);}
static __attribute__((noinline)) int condition(P mon,int id){return F(0x21bbac4,int,P,u32)(mon,id);}
#define PARAM F(0x2021280,int,u16,u32)
#ifndef SIX_TEST
static __attribute__((noinline)) int moveValue(u16 move,u32 key){return PARAM(move,key);}
#undef PARAM
#define PARAM moveValue
#endif
static __attribute__((noinline)) int moveKind(u16 id){return PARAM(id,2);}
#define MOVE F(0x21bacc0,u16,P,u32)
#define PP F(0x21bad84,u16,P,u32)
#define LAST F(0x21bbfa8,u16,P)
#ifndef SIX_TEST
static __attribute__((noinline)) u16 lastValue(P mon){return LAST(mon);}
#undef LAST
#define LAST lastValue
#endif
#define ID F(0x21bac40,u8,P)
#ifndef SIX_TEST
static __attribute__((noinline)) u16 slotMove(P mon,u32 slot){return MOVE(mon,slot);}
static __attribute__((noinline)) u16 slotPP(P mon,u32 slot){return PP(mon,slot);}
static __attribute__((noinline)) u8 monId(P mon){return ID(mon);}
#undef MOVE
#undef PP
#undef ID
#define MOVE slotMove
#define PP slotPP
#define ID monId
#endif
static __attribute__((noinline)) u32 EFFECT(u32 t,P mon){
    return F(0x21bd1b0,u32,u32,u32)(t,F(0x21baffc,u32,P)(mon));
}
static __attribute__((noinline)) u32 LAYERS(P flow,u8 side,u32 key){
    return F(0x21abe10,u32,P,u8,u32)(flow,side,key);
}
#define ENTRY __attribute__((used,noinline))
#include "reto-1755.h"
// Independent experiments; 0 reproduces the released 1.7.49 policy.
#ifndef RETO50
#define RETO50 53
#endif
#ifndef RETO52
#define RETO52 0
#endif
#ifndef RETO51_PACK
#define RETO51_PACK 1
#endif
#define R52_SPLIT (RETO52&1)
#define R52_SHIFT (RETO52&2)
#define R52_IMMUNE (RETO52&4)
#define R52_RACE (RETO52&8)
#define R52_ORDER (RETO52&16)
#define R50_FEEDBACK (RETO50&1)
#define R50_SEQUENCE (RETO50&2)
#define R50_VALUE (RETO50&4)
#define R50_CONTEXT (RETO50&8)
#define R50_CHOICE (RETO50&16)
#define R50_PRESSURE (RETO50&32)
#ifndef RETO50_LAYOUT
#define RETO50_LAYOUT 1
#endif
#ifndef RETO59_SPACE
#define RETO59_SPACE 0
#endif
#define R50_ROSTER_BASE (RETO50_LAYOUT?(0x02186d90+RETO59_SPACE):0x02186320)
#define R50_HISTORY_BASE (RETO50_LAYOUT?(0x02186e94+RETO59_SPACE):0x02186440)

// Tune one decision family at a time; zero preserves the 1.7.48 baseline.
#ifndef RETO49
#define RETO49 97
#endif
#define R49_KNOWN (RETO49&1)
_Static_assert(!RETO50_LAYOUT||(RETO49&1),"compact layout only with confirmed priorities");
#define R49_CLASSIC (RETO49&2)
#define R49_REPLACE (RETO49&4)
#define R49_PRIOR (RETO49&8)
#define R49_ENTRY (RETO49&16)
#define R49_VISIBLE (RETO49&32)
#define R49_HOLD (RETO49&64)
#define R49_CLOSER (RETO49&128)
#define R49_RESERVE_GUARD (RETO49&256)
#ifndef R49_MIN_ATTACK
#define R49_MIN_ATTACK 42
#endif
#ifndef R49_MIN_SAFE
#define R49_MIN_SAFE 45
#endif
typedef struct {
    u32 current;
    int score[4],initial[4];
    u8 pad[0x94-0x24],selfPos,targetPos,pad2[2];
    u32 style,type;
    u8 pad3[0x14];
    P flow,party,self,target;
} AI;
#ifndef SIX_TEST
_Static_assert(__builtin_offsetof(AI,self)==0xbc,"AI layout");

static __attribute__((noinline)) int challenge(u32 type){
    if(type!=1&&type!=2)return 0;
    P *game=*(P *volatile *)0x022071dc;
    if(!game||!*game)return 0;
    P keys=F(0x20104a4,P,P)(*game);
    return keys&&F(0x2010528,u32,P)(keys)==2;
}
#else
static int challenge(u32 type){return type==1;}
#endif
static __attribute__((noinline)) int sharesType(P a,P b){
    u8 x,y,u,v;
    F(0x21bafa8,void,P,u8*,u8*)(a,&x,&y);
    F(0x21bafa8,void,P,u8*,u8*)(b,&u,&v);
    return (x<18&&(x==u||x==v))||(y<18&&(y==u||y==v));
}
static __attribute__((noinline)) u32 damage(P flow,P a,P b,u16 move){
    // Native AI KO command, effectiveness enabled and minimum roll.
    return F(0x21ab954,u32,P,u8,u8,u16,u32,u32)(flow,ID(a),ID(b),move,1,0);
}
ENTRY u32 expertFlags(AI *ai,u32 flags){
    if((ai->selfPos&1)&&challenge(ai->type)){
        flags|=0x107; // basic, attack evaluation, expert, HP
        if(ai->style==1||ai->style==2)flags|=128;
    }
    return flags;
}
// The installer appends zero-initialized memory to overlay 170, reloaded per battle.
// Keep only revealed moves, indexed by battle mon ID rather than field position.
typedef struct {u16 moves[4];u32 types;u16 species,ability;u8 lastOut,form;u16 hp;} Seen;
#ifdef SIX_TEST
static Seen roster[13];
#define SEEN roster
#else
#define SEEN ((Seen *)R50_ROSTER_BASE)
#endif
static __attribute__((noinline)) Seen *observe(P b){
    u32 id=ID(b);
    Seen *s=&SEEN[id<12?id:12];
    u16 species=F(0x21bac44,u16,P)(b);
    u8 form=STAT(b,19);
    if(s->species!=species||s->form!=form){
        s->ability=0;
        if(s->species!=species){
            s->types=0;s->lastOut=0;
            for(int k=0;k<4;k++)s->moves[k]=0;
        }
        s->species=species;s->form=form;
    }
    s->hp=HP(b);
    u16 move=LAST(b);
    if(move){
        for(int i=0;i<4;i++){
            if(!s->moves[i]||s->moves[i]==move){s->moves[i]=move;break;}
        }
        u32 type=F(0x21bbfb0,u8,P)(b);
        if(type<18&&moveKind(move))s->types|=1u<<type;
    }
    return s;
}
// Gen V type and ability IDs. Mold Breaker, Turboblaze and Teravolt bypass these.
static __attribute__((noinline)) int immune(u32 type,u32 ability){
    return (type==4&&ability==26)||(type==9&&ability==18)||
        (type==10&&(ability==11||ability==87||ability==114))||
        (type==12&&(ability==10||ability==31||ability==78))||
        (type==11&&ability==157);
}
// Match each observed switch to the previous turn, never to a queued action.
// Each outgoing mon has independent confidence in one repeated defensive pivot.
typedef struct {
    u16 pair,guardAfter,ability;
    u8 incoming,type,count,stall,calledBluff,contexts;
} Pattern;
_Static_assert(sizeof(Pattern)==12,"reuse padding; keep battle memory size");
// Per attacker/defender lane. The two selectors in a double battle visit both
// targets. Count the last completed action once, never a command in progress.
typedef struct {
    Pattern mon[12];
    u16 turn,previousPair,log[16],forecast;
    u8 actor,foe,predicted,confidence,success,miss,context[16],lastContext;
    u8 passive,offense,retreat,commit;
    u8 switches[4],stays[4],age,weak,penalty,invested,rotations,caution,dry;
    u32 visited;
    u16 previousHP;
    u8 pivot,entered;
} History;
// Derived from the ROM's move table once per battle. Zero means unbuilt;
// a count above the capacity falls back to the full scan, never truncation.
#define PRIORITY_CAP 32
typedef struct {
    History lane[4];
    u16 switchedAt[2];
    u8 switched[2];
#if !RETO50_LAYOUT
    u8 priorityCount;
    u16 priorityMoves[PRIORITY_CAP];
#endif
} Memory;
#ifdef SIX_TEST
static Memory memory;
#define MEMORY (&memory)
#define ROLL(ai) roll
#else
#define MEMORY ((Memory *)R50_HISTORY_BASE)
_Static_assert(sizeof(Seen)*13<=R50_HISTORY_BASE-R50_ROSTER_BASE,"roster must fit before history");
_Static_assert(sizeof(Memory)<=0x0218723c+RETO59_SPACE-R50_HISTORY_BASE,"history must fit before version");
#define ROLL(ai) (*(u32 *)((u8 *)ai+0xcc))
#endif
_Static_assert(sizeof(Memory)<=0x800,"overlay memory");
#define MATCH(t,pair) F(0x21bd1b0,u32,u32,u32)(t,pair)
static __attribute__((noinline)) History *lane(u32 self,u32 target){
    return &MEMORY->lane[(self&2)+((target&2)>>1)];
}
// Small immutable lists share one lookup; keeping them in the linked
// patch avoids reading the move table when only the move ID matters.
static __attribute__((noinline)) int inList(u16 m,const u16 *ids){
    if(m)while(*ids){if(*ids++==m)return 1;}
    return 0;
}
static const u16 guards[]={182,197,588,596,661,792,852,908,0};
static const u16 physicalBoost[]={508,837,14,349,339,468,489,0};
static const u16 specialBoost[]={347,417,483,294,0};
static const u16 bothBoost[]={74,504,526,0};
static const u16 delayed[]={13,19,76,91,130,143,291,340,467,507,553,554,566,601,669,800,905,0};
static const u16 noTalk[]={102,117,118,119,165,166,214,253,264,267,274,382,383,448,562,606,607,
                                       690,704,744,896,897,898,899,900,0};
static const u16 counterMoves[]={389,909,68,243,368,704,894,918,0};
static const u16 noRepeat[]={369,521,812,38,528,344,36,457,452,0};
static const u16 statusMoves[]={47,86,92,95,137,139,142,261,281,320,464,0};
static const u16 powderMoves[]={77,78,79,147,0};
static const u16 allyOnly[]={270,266,476,502,495,671,607,0};
static const u16 sleepActions[]={47,79,95,142,147,281,320,464,0};
static const u16 dropActions[]={45,204,297,608,555,568,0};
static const u16 onEntry[]={252,660,561,0};
static const u16 needHistory[]={102,119,166,176,180,0};
static const u16 chooseItem[]={220,287,297,0};
static const u16 denial[]={269,114,46,18,0};
#if RETO52&8
static const u16 speedDropMoves[]={196,317,341,490,523,527,549,0};
static const u16 speedDropBlock[]={19,29,73,126,230,240,0};
#endif
#if RETO51_PACK
static const u16 entryTraps[]={191,390,446,564,0};
#define ENTRY_TRAP(m) inList(m,entryTraps)
#else
#define ENTRY_TRAP(m) ((m)==191||(m)==390||(m)==446||(m)==564)
#endif
static __attribute__((noinline)) int tierOf(u16 m){return (signed char)PARAM(m,6);}
static __attribute__((noinline)) int guardMove(u16 m){
    return inList(m,guards);
}
// Weighted suffix matching, including variable-length sequences and health
// context. Require independent examples, reward successful recent forecasts.
static __attribute__((noinline)) void forecast(History *h,u8 context){
    int best=0,second=0,examples=0;
    u16 next=0;
    // A repeated cycle already wins over every suffix. Check it first.
    for(int len=1;len<=6;len++){
        int k=0;
        while(k<len&&h->log[15-k]&&h->log[15-k]==h->log[15-len-k])k++;
        if(k==len){
            next=h->log[16-len];best=32;examples=2;break;
        }
    }
    if(!next)for(int i=15;i>=0&&h->log[i];i--){
        u16 token=h->log[i];
        // Score each distinct move once, at its most recent occurrence.
        int j=15;
        while(h->log[j]!=token)j--;
        if(j!=i)continue;
        int score=0,n=0,matched=0;
        for(;j>=0&&h->log[j];j--){
            if(h->log[j]!=token)continue;
            int k=0;
            while(k<5&&j>k&&h->log[j-1-k]==h->log[15-k])k++;
            if(k)matched++;
            if(!k&&h->context[j]!=context)continue;
            n++;
            score+=(j>=12?4:j>=8?3:1)+(h->context[j]==context?3:0)+k*5;
        }
        if(n<2||matched<2)continue;
        if(score>best){
            second=best;best=score;examples=n;next=token;
        }else if(score>second)second=score;
    }
    int margin=best-second+h->success*2-h->miss*5;
    if(R50_SEQUENCE&&h->miss&&!h->success&&margin>7)margin=7;
    if(guardMove(next)&&guardMove(h->log[15])&&!guardMove(h->log[14]))next=0;
    h->forecast=examples>=2&&margin>=8?next:0;
    h->confidence=margin<0?0:margin>100?100:margin;
}
static __attribute__((noinline)) Pattern *learn(History *h,P flow,P a,P b,u32 turn,u32 pos,int doubles,Seen *seen){
    u32 actor=ID(a)+1,foe=ID(b)+1;
    if(foe>12)return 0;
    Pattern *p=&h->mon[foe-1];
    if(h->actor&&h->turn==turn)return p;
    int continuous=h->actor&&(u16)(turn-h->turn)==1;
    // A surviving outgoing foe suggests a deliberate counter. Never read its
    // replacement's unrevealed moves or the pending command.
    h->entered=h->actor!=actor;
    h->pivot=0;
    if(!doubles&&continuous&&actor==h->actor&&h->foe&&h->foe<=12&&h->foe!=foe){
        P old=F(0x21ab834,P,P,u8)(flow,h->foe-1);
        h->pivot=old&&HP(old)>0;
        if(old)SEEN[h->foe-1].hp=HP(old);
    }
    // Learn the timing of exits across opponents. Age 1 means they took
    // one action after entering. Don't learn a forced replacement as a read
    // until a previously seen opponent has actually returned.
    u32 lost=h->previousHP>HP(a)?h->previousHP-HP(a):0;
    h->previousHP=HP(a);
    if(!continuous||h->actor!=actor){
        for(int i=0;i<4;i++)h->switches[i]=h->stays[i]=0;
        h->visited=0;
        h->age=h->weak=h->penalty=h->rotations=h->caution=h->dry=0;
    }else{
        u8 age=h->age;
        if(h->switches[age]+h->stays[age]>=7){
            h->switches[age]>>=1;
            h->stays[age]>>=1;
        }
        if(h->foe!=foe){
            h->switches[age]++;
            h->dry=0;
            // A switch after our conservative reply reopens this timing.
            h->caution&=~(1u<<age);
            if((h->visited&(1u<<foe))&&h->rotations<5)h->rotations++;
            h->age=0;
            if(h->penalty)h->penalty--;
        }else{
            h->stays[age]++;
            if(age<3)h->age++;
            if(h->invested||h->predicted){
                h->penalty=3;
                h->caution|=1u<<age;
            }
            else if(h->penalty)h->penalty--;
            if(age>=2&&h->rotations)h->rotations--;
            // Net HP alone cannot distinguish a miss from a weak hit.
            // Require repeated low pressure and recheck revealed damage.
            if(LAST(b)&&moveKind(LAST(b))&&lost*8<=maxHP(a)&&!guardMove(LAST(a))){
                if(h->dry<3)h->dry++;
            }else h->dry=0;
            if(LAST(b)&&moveKind(LAST(b))&&lost*4<=maxHP(a)&&h->weak<4)h->weak++;
        }
        if(lost*3>=maxHP(a)){h->weak=0;h->penalty=3;}
    }
    h->visited|=1u<<foe;
    h->invested=0;
    if(continuous&&h->actor==actor){
        Pattern *old=&h->mon[h->foe-1];
        u16 move=LAST(a);
        u32 type=F(0x21bbfb0,u8,P)(a);
        if(h->foe!=foe&&(doubles||h->pivot)&&move&&moveKind(move)&&type<18&&
           (!doubles||F(0x21bbfc4,u8,P)(a)==pos||PARAM(move,27)==4||PARAM(move,27)==5)){
            u16 pair=F(0x21baffc,u16,P)(b);
            if(old->incoming==foe&&h->predicted)old->calledBluff=0;
            else if((MATCH(type,pair)<3&&MATCH(type,pair)<MATCH(type,h->previousPair))||immune(type,seen->ability)){
                if(old->incoming!=foe||old->type!=type){
                    old->count=0;old->calledBluff=0;
                    if(R50_CONTEXT)old->contexts=0;
                }else if(R50_FEEDBACK&&old->calledBluff)old->calledBluff--;
                if(R50_CONTEXT)old->contexts|=1u<<h->lastContext;
                old->incoming=foe;old->type=type;
                if(old->count<3)old->count++;
            }else if(old->count)old->count--;
            if(old->incoming==foe){old->pair=pair;old->ability=seen->ability;}
        }else if(h->foe==foe&&old->count){
            // A stay on our coverage read is evidence for a counter-read.
            if(h->predicted){
                old->calledBluff=R50_FEEDBACK?2:1;
                if(R50_FEEDBACK&&old->count>1)old->count--;
            }else old->count--;
        }
    }
    // Recent play style across the whole opponent side of this lane. These
    // are weak priors, never a free turn on their own.
    if(continuous){
        if(h->retreat+h->commit>=12){h->retreat>>=1;h->commit>>=1;}
        if(h->foe!=foe)h->retreat++;
        else{
            h->commit++;
            u16 m=LAST(b);
            if(h->passive+h->offense>=12){h->passive>>=1;h->offense>>=1;}
            if(m&&moveKind(m))h->offense++;
            else if(m)h->passive++;
        }
    }
    if(!continuous||h->foe!=foe){
        p->stall=0;h->success=0;h->miss=0;h->forecast=0;
        for(int i=0;i<16;i++)h->log[i]=0;
    }else{
        u16 used=LAST(b);
        if(h->forecast&&used){
            if(h->forecast==used){
                if(h->success<4)h->success++;
                if(h->miss)h->miss--;
            }else{
                h->success=0;
                if(h->miss<4)h->miss++;
            }
        }else if(R50_SEQUENCE&&used&&h->miss)h->miss--;
        for(int i=0;i<15;i++){h->log[i]=h->log[i+1];h->context[i]=h->context[i+1];}
        // Learn the move preceding Protect per opponent, across switches.
        if(guardMove(used)&&h->log[14]&&!guardMove(h->log[14]))p->guardAfter=h->log[14];
        else if(used&&h->log[14]==p->guardAfter)p->guardAfter=0;
        h->log[15]=used;h->context[15]=h->lastContext;
        if(used&&!PARAM(used,2)){if(p->stall<3)p->stall++;}
        else p->stall=0;
    }
    u8 context=(HP(b)*2<=maxHP(b))|((HP(a)*2<=maxHP(a))<<1);
    forecast(h,context);
    h->lastContext=context;
    h->previousPair=F(0x21baffc,u16,P)(b);
    h->turn=turn;h->foe=foe;h->actor=actor;h->predicted=0;
    return p;
}
// BattleMon stage bytes are neutral at 6.
static __attribute__((noinline)) int entryOnly(u16 m){return inList(m,onEntry);}
static int stage(P mon,int offset){
#ifdef SHOWDOWN_TEST
    return M(mon)[32+offset-0xfc];
#elif defined(SIX_TEST)
    return offset==0xfc?6-M(mon)->drop+2*M(mon)->stage:6;
#else
    return ((u8*)mon)[offset];
#endif
}

#ifndef RETO51_PRECISION
#define RETO51_PRECISION 0
#endif
#if RETO51_PRECISION
// Only the two public stages. Do not model hidden evasion items; keep a
// conservative 8-bit fixed-point rate rather than a Thumb division call.
static __attribute__((noinline)) int reliableAccuracy(P a,P b,u16 move,Seen *seen){
    int acc=PARAM(move,4);
    if(!acc||acc>=101||ownAbility(a)==99||seen->ability==99)return 100;
    int drop=stage(b,0x102)-stage(a,0x101);
    if(drop<=0)return acc;
    static const u8 rates[]={192,153,128,109,96,85};
    return (acc*rates[drop>=6?5:drop-1])>>8;
}
#endif
// Use current stages regardless of their source. Never replay a past boost.
static __attribute__((noinline)) int offensive(P b){
    return stage(b,0xfc)>6||stage(b,0xfe)>6;
}
static __attribute__((noinline)) int boosted(P b){
#if RETO51_PACK
    for(int k=0xfc;k<=0x100;k++)if(stage(b,k)>6)return 1;
    return 0;
#else
    return offensive(b)||stage(b,0x100)>6||stage(b,0xfd)>6||stage(b,0xff)>6;
#endif
}
static int boostClass(u16 m);
static __attribute__((noinline)) void breakCycle(AI *ai,Pattern *p){
    if(!p)return;
    History *h=lane(ai->selfPos,ai->targetPos);
    u16 next=h->forecast;
    // A one-step read can guide a move, never force a switch by itself.
    if(!ai->style&&p->guardAfter&&p->guardAfter==LAST(ai->target)&&h->confidence<15)next=182;
    if(next&&moveKind(next)&&h->confidence>=15){
        // Reward a priority finish or a defensive turn against observed lethal damage.
        if(damage(ai->flow,ai->target,ai->self,next)>=HP(ai->self)){
            for(int i=0;i<4;i++){
                u16 m=MOVE(ai->self,i);
                if(!m||ai->initial[i]<=0||ai->score[i]<80||!PP(ai->self,i))continue;
                if(guardMove(m)&&LAST(ai->self)!=m)ai->score[i]+=8;
                if(moveKind(m)&&(signed char)PARAM(m,6)>0)ai->score[i]+=8;
            }
        }
        return;
    }
    // A defensive player tends to provide more opportunities for Taunt.
    if(p->stall<2&&(!next||moveKind(next))&&
       !(p->stall&&h->passive>=4&&h->passive>h->offense*2))return;
    int guard=guardMove(next);
    if(guard&&ai->style==1){
        // Redirect attention to the other foe if one is likely to Protect.
        P other=F(0x21819fc,P,P,u8)(ai,ai->targetPos^2);
        if(other&&HP(other))for(int j=0;j<4;j++){
            u16 m=MOVE(ai->self,j);
            if(m&&m!=364&&moveKind(m)&&PARAM(m,27)<4&&ai->score[j]>1)
                ai->score[j]=ai->score[j]>480?88:ai->score[j]/2;
        }
    }
    int best=-1,score=0;
    for(int i=0;i<4;i++){
        if(ai->initial[i]<=0||ai->score[i]<=1)continue;
        u16 m=MOVE(ai->self,i);
        if(!m||!PP(ai->self,i))continue;
        // Sucker Punch and damage counters fail on passive turns.
        if(inList(m,counterMoves)){ai->score[i]=1;continue;}
        if(ai->score[i]>score)score=ai->score[i];
        if(ai->score[i]<88||m==LAST(ai->self)||(moveKind(m)&&m!=364))continue;
        if(guard){
            if(m==364){best=i;continue;} // Feint
            if((best<0||MOVE(ai->self,best)!=364)&&(boostClass(m)||m==446||m==164||PARAM(m,26)>0))best=i;
        }else if(m==269||m==227)ai->score[i]+=20; // Taunt or Encore
    }
    if(guard&&best>=0&&(ROLL(ai)&3)!=3)ai->score[best]=score+16;
}
// Toggled independently by evaluar-reto-1748.py. Zero reproduces 1.7.47.
#ifndef RETO48
#define RETO48 48
#endif
#define R48_ENTRY (RETO48&1)
#define R48_UNKNOWN (RETO48&2)
#define R48_READ (RETO48&4)
#define R48_TEAM (RETO48&8)
#define R48_PRUDENT (RETO48&32)
static __attribute__((noinline)) void predict(AI *ai,Pattern *p,int finish){
    // Require two independent examples before committing to coverage.
    if(!p||!p->count)return;
    // A single scouted switch is a soft read, never a reason to throw a KO.
    int probe=p->count==1;
    if(probe&&(ai->style||!(ROLL(ai)&1)))return;
    if(p->calledBluff){
        // Keep the direct line; in the adaptive policy only renewed observed
        // pivots reopen a failed read, not simply issuing another choice.
        if(!R50_FEEDBACK)p->calledBluff=0;
        return;
    }
    int top=-1,best=0,value=0,choice=-1;
    for(int i=0;i<4;i++){
        if(ai->initial[i]<=0||ai->score[i]<=1)continue;
        u16 m=MOVE(ai->self,i);
        if(!m||!PP(ai->self,i))continue;
        if(ai->score[i]>best){best=ai->score[i];top=i;}
        if(!moveKind(m)||entryOnly(m)||inList(m,counterMoves))continue;
        u32 type=PARAM(m,0);
        if(type>=18||immune(type,p->ability))continue;
        int eff=MATCH(type,p->pair);
        if(eff<3)continue;
        int power=PARAM(m,3),accuracy=PARAM(m,4);
        if(power<2)continue;
        if(probe&&(ai->score[i]<90||(eff==3&&accuracy&&accuracy<90)))continue;
        int merit=(eff-2)*power*(accuracy?accuracy:100);
        if(merit>value){value=merit;choice=i;}
    }
    if(top<0||choice<0||choice==top||PARAM(MOVE(ai->self,top),0)!=p->type)return;
    // A speculative pivot read cannot buy the right to throw a secure KO.
    if(R48_READ&&!ai->style&&((finish&1)||(probe&&ai->score[choice]+32<best)))return;
    if(R48_PRUDENT&&!ai->style&&(finish&1)&&(probe||(finish&2)))return;
    if(R50_VALUE&&!ai->style&&(finish&2)&&ai->score[choice]+24<best)return;
    if(R50_CONTEXT&&!ai->style&&p->count<3&&(finish&3)&&
       !(p->contexts&(1u<<lane(ai->selfPos,ai->targetPos)->lastContext)))return;
    // The native selector breaks ties. Occasionally keep the direct line.
    if(probe&&best>=400){
        int acc=PARAM(MOVE(ai->self,top),4);
        if(!acc||acc>=80)return;
    }
    if(p->count==3&&(ROLL(ai)&3)==3)return;
    ai->score[choice]=best+12;
    lane(ai->selfPos,ai->targetPos)->predicted=1;
}
// A returning opponent and repeated exits at the same point in the
// sequence matter more than the overall switch rate.
static int opening(History *h){
    int exits=h->switches[h->age],stays=h->stays[h->age];
    if((h->caution&(1u<<h->age))||h->penalty)return 0;
    if(!h->rotations||exits<2||exits<=stays)return h->dry>=2?1:0;
    return exits*3-stays*2+h->rotations+h->weak;
}
static int boostClass(u16 m){
    if(inList(m,physicalBoost))return 1;
    if(inList(m,specialBoost))return 2;
    if(inList(m,bothBoost))return 3;
    return 0;
}
static __attribute__((noinline)) int exploit(AI *ai,History *h,u32 danger,u32 force){
    int confidence=opening(h);
    P a=ai->self;
    // When trapped in a poor matchup, consider boosting into priority.
    int probe=!confidence;
    if(probe){
        if(!force||h->penalty||h->caution||HP(a)*3<maxHP(a)*2)return 0;
        confidence=2;
    }
    if(confidence==1&&danger*5>HP(a))return 0;
    if(!confidence||danger*5>=HP(a)*3||HP(a)*3<=maxHP(a))return 0;
    int attacks=0,top=0,best=-1,value=0;
    for(int i=0;i<4;i++){
        u16 m=MOVE(a,i);
        if(!m||ai->initial[i]<=0||!PP(a,i))continue;
        if(ai->score[i]>top)top=ai->score[i];
        if(ai->score[i]>1&&PARAM(m,3)>1)attacks|=moveKind(m);
    }
    // A likely KO takes precedence except against a very reliable loop.
    if(top>=370&&(confidence<11||!h->weak))return 0;
    for(int i=0;i<4;i++){
        u16 m=MOVE(a,i);
        if(!m||ai->initial[i]<=0||ai->score[i]<88||!PP(a,i)||moveKind(m)||m==LAST(a))continue;
        int merit=0;
        if(boostClass(m)&attacks){
            if((boostClass(m)&1&&stage(a,0xfc)>=9)||(boostClass(m)&2&&stage(a,0xfe)>=9))continue;
            merit=32+(m==504||m==483||m==349?6:0);
        }else if(ENTRY_TRAP(m)){
            if((m==191&&LAYERS(ai->flow,ai->targetPos,6)>=3)||
               (m==390&&LAYERS(ai->flow,ai->targetPos,7)>=2)||
               (m==446&&LAYERS(ai->flow,ai->targetPos,8)))continue;
            merit=m==446?29:19;
        }else if(PARAM(m,26)>0&&PARAM(m,27)==7&&HP(a)*5<maxHP(a)*3)merit=41;
        if(probe&&!(boostClass(m)&force))continue;
        if(merit&&merit+ai->score[i]>value){best=i;value=merit+ai->score[i];}
    }
    if(best<0)return 0;
    ai->score[best]=top+18;
    h->invested=1;
    return 1;
}
// For each opener try every finish against the strongest observed first
// reply, then the worst reply that can beat the finisher. Ties are unsafe.
typedef struct {u32 hit; int priority,accuracy,repeat;} Route;
static int exposure(P,P);
static __attribute__((noinline)) void plan(AI *ai,Route *ours,Route *theirs,u32 danger,Pattern *p,Seen *seen){
    u32 hp=HP(ai->target),life=HP(ai->self);
    u32 speed=currentSpeed(ai->self),foeSpeed=currentSpeed(ai->target);
    int slow=speed<=foeSpeed;
    // Budget one neutral hit per exposed turn without adding a fake move to memory.
    if(!slow&&!seen->moves[3]&&exposure(ai->target,ai->self)<3){
        // Remain conservative without attributing an invented move to the foe.
        u32 risk=maxHP(ai->self)>>(R49_PRIOR?(seen->moves[1]?3:2):1);
        if(risk>danger)danger=risk;
    }
    History *h=lane(ai->selfPos,ai->targetPos);
    u16 reply=h->confidence>=14?h->forecast:LAST(ai->target);
    int setup=offensive(ai->target);
    // STAT already includes the current speed modifiers.
    u32 needed=hp;
    if(reply&&!moveKind(reply)&&PARAM(reply,26)>0){
        u32 max=maxHP(ai->target);
        needed+=max/2;
        if(slow&&needed>max)needed=max;
    }
    // A seen opposing switch has no safe bench damage call. Estimate both hits
    // using the revealed type pair and ability, never the queued command.
    u32 pivot[4]={0};
    u32 reserve=p->incoming&&p->incoming<=12?SEEN[p->incoming-1].hp:0;
    if(p->count&&reserve&&!p->calledBluff){
        for(int i=0;i<4;i++)if(ours[i].hit&&ai->score[i]>=85){
            u32 t=PARAM(MOVE(ai->self,i),0);
            if(t<18&&!immune(t,p->ability)){
                int e=MATCH(t,p->pair);
                if(e)pivot[i]=(ours[i].hit<<e)>>EFFECT(t,ai->target);
            }
        }
    }
#if RETO52&8
    int race=slow&&danger&&danger*6<life*5&&danger*12>=life*5&&speed*3>foeSpeed*2&&
        stage(ai->target,0x100)==6&&!inList(seen->ability,speedDropBlock);
#endif
    for(int i=0;i<4;i++){
        if(!ours[i].hit||!ours[i].repeat)continue;
        Route first=ours[i];
        if(first.hit>=hp||ai->score[i]<85)continue;
#if RETO52&8
        int reordered=race&&first.accuracy>=95&&inList(MOVE(ai->self,i),speedDropMoves);
#endif
        int best=0,cover=0;
        for(int j=0;j<4;j++){
            if(!ours[j].hit||!ours[j].repeat)continue;
            Route end=ours[j];
            if(ai->score[j]<85||
               (i==j&&PP(ai->self,i)<2))continue;
            // Allow a different follow-up if the target switches out.
            if(pivot[i]&&pivot[j]&&pivot[i]+pivot[j]>=reserve)cover=1;
            // A,A,B is a fallback when two attacks fall short. Only repeat
            // an accurate opening into known damage, never through recovery.
            int extra=first.hit+end.hit<needed;
            if(extra&&(!danger||setup||needed!=hp||first.accuracy!=100||
               first.hit*2+end.hit<hp||PP(ai->self,i)<2+(i==j)))continue;
            // Unknown coverage: prefer a priority finish that needs just
            // one exchange, without assuming the opponent has no attacks.
            if(!danger&&end.priority<=0)continue;
            u32 before=0;
            int stillSlow=slow;
#if RETO52&8
            if(reordered&&!extra)stillSlow=0;
#endif
            for(int k=0;k<4;k++)
                if(theirs[k].priority+stillSlow>end.priority&&theirs[k].hit>before)
                    before=theirs[k].hit;
            // The engine estimates minimum rolls. Budget for high rolls too.
            if((danger*(1+extra)+before)*6>=life*5)continue;

            if(setup&&!end.priority&&slow&&danger*2>=life)continue;
            int merit=first.accuracy*end.accuracy;
            if(end.priority>0&&!before)merit+=1200;
            if(extra)merit-=3000;
            if(merit>best)best=merit;
        }
        if(best>=6400)ai->score[i]+=6+((best-6400)>>8);
        // Prefer a reliable two-hit line when the revealed reply leaves time.
        if(best>=10000&&first.hit*2>=hp&&danger)ai->score[i]+=45;
        if(cover&&best>=6400)ai->score[i]+=42;
    }
}
// Use both public types as a prior for same-type attacks. The native
// type-pair getter also handles temporarily suppressed Flying types.
static __attribute__((noinline)) int pressureType(P source,P target){
    u8 t,s;
    F(0x21bafa8,void,P,u8*,u8*)(source,&t,&s);
    u32 pair=F(0x21baffc,u16,P)(target);
    if(t>=18&&s>=18)return 18;
    int value=-1;
    if((RETO48&16)&&!RETO50){
        if(t<18)value=MATCH(t,pair);
        if(s<18&&s!=t){int alt=MATCH(s,pair);if(alt>value){t=s;value=alt;}}
    }else if(t>=18||(s<18&&MATCH(s,pair)>MATCH(t,pair)))t=s;
    // Do not discard a visible same-type risk after just two moves.
    u32 id=ID(source);
    if(id<12&&SEEN[id].types){
        Seen *known=&SEEN[id];
        if(known->moves[3]){t=18;value=-1;}
        for(int k=0;k<18;k++)if((known->types>>k)&1){
            if((RETO48&16)&&!RETO50){
                if(k!=t){int alt=MATCH(k,pair);if(alt>value){t=k;value=alt;}}
            }else if(t>=18||MATCH(k,pair)>MATCH(t,pair))t=k;
        }
    }
    return t;
}
static __attribute__((noinline)) int exposure(P source,P target){
    int type=pressureType(source,target);
    return type>=18?3:EFFECT(type,target);
}
static __attribute__((noinline)) int typeEdge(P source,P target){return exposure(source,target)>3;}
// Estimate which side gets the last hit using only visible stages, speed,
// typing and the strongest revealed damage. Preserve Expert vetoes.
static __attribute__((noinline)) int hasType(P b,int type){
    u8 t,s;
    F(0x21bafa8,void,P,u8*,u8*)(b,&t,&s);
    return t==type||s==type;
}
#define powderTarget(b) (!hasType(b,11))
// Policy weights selected by calibrar-reto.py. Hard legality and KO
// decisions do not participate in the parameter search.
#ifndef RETO_ATTACK
#define RETO_ATTACK 45
#endif
#ifndef RETO_FAST
#define RETO_FAST 16
#endif
#ifndef RETO_HEALTH
#define RETO_HEALTH 60
#endif
#ifndef RETO_MARGIN
#define RETO_MARGIN 2
#endif
#ifndef RETO51_UTILITY
#define RETO51_UTILITY 2
#endif
#ifndef RETO51_SETUP
#define RETO51_SETUP 2
#endif
#ifndef RETO51_REPOSITION
#define RETO51_REPOSITION 8
#endif
static __attribute__((noinline)) int tempo(AI *ai,Route *ours,u32 danger,int priorityRisk){
    P a=ai->self,b=ai->target;
    int fast=currentSpeed(a)>currentSpeed(b),risk=exposure(b,a);
    int advantage=typeEdge(a,b),off=stage(b,0xfc),sp=stage(b,0xfe);
    if(sp>off)off=sp;
    u32 hp=HP(b),life=HP(a),max=maxHP(a);
    u32 estimate=risk>=4?90:risk==3?47:28;
    int threatened=danger*11>=life*10||life*200<=max*estimate*(off>6?off-4:2);
    int target=-1,boost=-1,category=0,utility=-1;
    u32 best=0,highest=0;
    for(int i=0;i<4;i++){
        if(ai->initial[i]<=0||ai->score[i]<85||!PP(a,i))continue;
        u16 m=MOVE(a,i);
        if(!m)continue;
        if(boostClass(m)&&m!=LAST(a))boost=i;
        if(ai->score[i]>=95&&LAST(a)!=m&&
           ((m==86&&!fast&&(!R52_SHIFT||currentSpeed(a)*2>currentSpeed(b)))||(fast&&(m==95||((m==79||m==147)&&powderTarget(b))))||
            (life*2<max&&PARAM(m,26)>0&&PARAM(m,27)==7)||
            // A fast lead can punish later switches if direct damage is low.
            ((m==115||m==113||m==564||(m==446&&fast&&!LAYERS(ai->flow,ai->targetPos,8)))&&
             F(0x21abc78,u16,P)(ai->flow)<(m==446?2:7)))){
            if(!R52_ORDER||m!=564||utility<0||MOVE(a,utility)!=86)utility=i;
        }
        u32 hit=ours[i].hit;
        if(!hit)continue;
        if(hit>highest){highest=hit;category=moveKind(m);}
        u32 merit=hit*ours[i].accuracy;
        // Do not settle for chip solely on a type-based threat estimate.
        int lastChance=!fast&&threatened&&(danger*6>=life*5||hit*3>=hp);
        if(ours[i].priority>0&&(lastChance||hit>=hp||(!fast&&hit*10>=hp*9)))
            merit+=100000;
        if(m==282)merit+=merit>>2; // Knock Off also denies item effects.
        if(merit>best){best=merit;target=i;}
    }
    if(target<0)return 0;
    // Do not assume a free setup against a deliberate entry, especially
    // when the new opponent is faster or has revealed coverage.
    int incoming=lane(ai->selfPos,ai->targetPos)->pivot;
    if(boost>=0&&off<=6&&(fast||risk<3||(!danger&&life==max))&&(!incoming||(fast&&risk<3&&danger*3<life))&&!boosted(b)&&(boostClass(MOVE(a,boost))&category)&&stage(a,category==2?0xfe:0xfc)<=6&&
       highest<hp&&life*100>=max*RETO_HEALTH&&
       (highest*3<hp*RETO51_SETUP||advantage)&&risk<=3&&
       (danger*2<life||(fast&&!priorityRisk&&danger*3<life*2))&&
       !guardMove(LAST(b))){
        ai->score[boost]+=550;return 1;
    }
    if(utility>=0&&!threatened&&off<=6&&highest*RETO51_UTILITY<hp){
        if(!R52_SPLIT||highest*3<hp||(MOVE(a,utility)!=446&&MOVE(a,utility)!=564))
            ai->score[utility]+=65;
    }
    if(highest<hp)ai->score[target]+=35;
    return 0;
}
// Single-turn finishes and ordinary charge moves have different timing.
// The same public weather query the trainer AI uses. Power Herb skips
// charging, except on Sky Drop. Sun and rain can remove the charge turn.
static __attribute__((noinline)) u8 weather(void){return F(0x21d59b0,u8,void)();}
static __attribute__((noinline)) int needsCharge(u16 m,P a){
    if(!inList(m,delayed))return 0;
    if((m==76||m==669)&&weather()==1)return 0;
    if(m==905&&weather()==2)return 0;
    return m==507||itemOf(a)!=271;
}
static __attribute__((noinline)) int asleep(P mon,u32 ability){
    return status(mon)==2||ability==213; // Comatose
}
static __attribute__((noinline)) int reactive(u16 m){
    // These can pay off, but cannot guarantee damage before the turn resolves.
    return m==264||m==117||inList(m,counterMoves);
}
static __attribute__((noinline)) int prepared(P a,u16 move){
    // Active slots, not the species' learnset. Sleep Talk needs a callable
    // move. Last Resort needs every other slot to have been used on this stay.
    int found=0;
    for(int i=0;i<4;i++){
        u16 m=MOVE(a,i);
        if(!m||m==move)continue;
        if(move==214){
            if(!inList(m,noTalk)&&!inList(m,delayed))return 1;
        }else{
            if(!F(0x21bace0,u8,P,u8)(a,i))return 0;
            found=1;
        }
    }
    return found;
}
// Only called for our own active or reserves. State from the foe must be
// public (types, status, previous action or observed ability). h==0: entry.
static __attribute__((noinline)) int effectiveMove(P a,P b,u16 move,History *h,Seen *seen){
    if(entryOnly(move))return !h||h->entered;
    if(inList(move,needHistory))return LAST(b)!=0;
    switch(move){
    case 485:return sharesType(a,b);
    case 694:return weather()==3;
    case 682:case 892:return hasType(a,move==682?9:12);
    case 868:case 880:return HP(a)*2>maxHP(a);
    case 775:return HP(a)*3>maxHP(a);
    case 173:case 214:{
        u32 own=ownAbility(a);
        return asleep(a,own)&&(move==214?prepared(a,move):
               seen->ability!=43||own==104||own==163||own==164);
    }
    case 138:case 171:
        return asleep(b,seen->ability)&&(move!=171||!condition(b,9));
    case 254:case 255:case 256:{
        u32 n=F(0x21bc1ac,u8,P,u32)(a,0);
        return move==254?n<3:n&&(move!=256||HP(a)<maxHP(a));
    }
    case 387:return h&&prepared(a,move);
    case 278:case 562:{
        u32 used=F(0x21bbf40,u16,P)(a);
        return move==278?used&&!itemOf(a):F(0x2026bf4,int,u16)(used);
    }
    case 363:case 374:case 516:case 747:{
        u32 item=itemOf(a);
        return item&&!condition(a,19)&&ownAbility(a)!=103&&
            ((move!=363&&move!=747)||F(0x2026bf4,int,u16)(item));
    }
    case 375:return status(a)&&!status(b);
    case 287:return status(a);
    case 156:return HP(a)<maxHP(a)&&!asleep(a,ownAbility(a))&&!condition(a,15)&&
                     ownAbility(a)!=15&&ownAbility(a)!=72;
    case 187:return HP(a)*2>maxHP(a)&&stage(a,0xfc)<12;
    case 164:return HP(a)*4>maxHP(a);
    case 283:return HP(a)<HP(b);
    case 50:case 227:return LAST(b)&&!condition(b,move==50?13:23);

    case 73:return powderTarget(b)&&!condition(b,18);
    case 269:return !condition(b,11);
    case 259:return !condition(b,12);
    case 275:return !condition(a,21);
    case 393:return !condition(a,30);
    default:
        if(moveKind(move))return 1;
        if(inList(move,powderMoves)){
            if(!powderTarget(b)||seen->ability==142)return 0;
        }else if(!inList(move,statusMoves))return 1;
        if(inList(move,sleepActions)&&
           (seen->ability==15||seen->ability==72||seen->ability==175||condition(b,14)))return 0;
        return !status(b)&&seen->ability!=213;
    }
}
static __attribute__((noinline)) int seenAttack(P a,P b,u16 m,Seen *seen){
    if(!m||!moveKind(m)||entryOnly(m))return 0;
    if(m==485)return sharesType(a,b);
    if(m==173)return asleep(b,seen->ability);
    if(m==138)return asleep(a,ownAbility(a));
    return 1;
}
static __attribute__((noinline)) int choiceItem(P a){
    u32 item=itemOf(a);
    return inList(item,chooseItem);
}
ENTRY void rankMoves(AI *ai){
    if(!(ai->selfPos&1)||!challenge(ai->type)){
        // Installer resolves this to the optional gentle AI, or zero.
        volatile u32 gentle=0xfacebeef;
        if(gentle)F(gentle,void,P)(ai);
        return;
    }
    if((ai->targetPos&1)||!ai->self||!ai->target)return;
    P a=ai->self,b=ai->target;
    u32 hp=HP(b);
    if(!hp)return;
    Seen *seen=observe(b);
    u32 shown=F(0x21e04ec,u8,u8)(ai->targetPos);
    if(shown)seen->ability=shown;
    Pattern *pattern=ai->style<=1?learn(lane(ai->selfPos,ai->targetPos),ai->flow,a,b,
        F(0x21abc78,u16,P)(ai->flow),ai->targetPos,ai->style==1,seen):0;
    u32 speedA=currentSpeed(a),speedB=currentSpeed(b);
    u32 own=ownAbility(a);
    int bypass=own==104||own==163||own==164;
    P ally=0,other=0;
    if(ai->style==1){
        ally=F(0x21819fc,P,P,u8)(ai,ai->selfPos^2);
        other=F(0x21819fc,P,P,u8)(ai,ai->targetPos^2);
        if(ally&&!HP(ally))ally=0;
        if(other&&!HP(other))other=0;
    }
    int priorityRisk=0,lethal=0,urgentTier=-8;
    Route ours[4],theirs[4];
    for(int k=0;k<4;k++){
        ours[k].hit=theirs[k].hit=0;
        theirs[k].priority=0;
    }
    u32 danger=0;
    for(int k=0;k<4&&seen->moves[k];k++){
        u16 m=seen->moves[k];
        if(!seenAttack(a,b,m,seen))continue;
        if((signed char)PARAM(m,6)>0)priorityRisk=1;
        u32 incoming=damage(ai->flow,b,a,m);
        theirs[k].hit=incoming;
        theirs[k].priority=(signed char)PARAM(m,6);
        if(incoming>danger)danger=incoming;
        if(incoming>=HP(a))lethal=1;
        if(incoming*6>=HP(a)*5&&theirs[k].priority>urgentTier)
            urgentTier=theirs[k].priority;
    }
    int bestSlot=-1,finish=0;
    u32 pressure=0,quick=0,strong=0;
    u16 last=LAST(a);
    for(u32 i=0;i<4;i++){
        if(ai->initial[i]<=0||ai->score[i]<=0)continue;
        u16 move=MOVE(a,i);
        History *style=lane(ai->selfPos,ai->targetPos);
        if(!move||!PP(a,i)||!effectiveMove(a,b,move,style,seen)||
           (!ai->style&&inList(move,allyOnly))){
            ai->score[i]=0;continue;
        }
        if((move==173||move==214)&&own!=213&&ai->score[i]>=70)
            ai->score[i]+=900;
        if(pattern&&style->retreat>=4&&style->retreat>style->commit){
            if(ENTRY_TRAP(move)){
                int full=(move==191&&LAYERS(ai->flow,ai->targetPos,6)>=3)||
                    (move==390&&LAYERS(ai->flow,ai->targetPos,7)>=2)||
                    (move==446&&LAYERS(ai->flow,ai->targetPos,8));
                if(full)ai->score[i]=1;
                else if(move!=last&&ai->score[i]>=98)ai->score[i]+=11;
            }
            if(move==369||move==521||move==812)ai->score[i]+=4;
        }
        if(!moveKind(move)){
            if(R52_IMMUNE&&move==86&&(!EFFECT(12,b)||
               (!bypass&&(seen->ability==7||immune(12,seen->ability))))){ai->score[i]=0;continue;}
            // A self boost on a Choice item trades away the entire attack set.
            // Keep it selectable if there is literally no better legal action.
            if(R50_CHOICE&&!ai->style&&boostClass(move)&&choiceItem(a)&&
               !condition(a,19)&&own!=103){ai->score[i]=1;continue;}
            // Protect, Detect and King's Shield can buy a Speed Boost turn.
            if(move==182||move==197||move==588){
                if(move==last)ai->score[i]=1;
                else if(own==3&&speedA<=speedB)ai->score[i]+=12;
            }else if(PARAM(move,26)>0&&PARAM(move,27)==7){
                if(HP(a)*4>=maxHP(a)*3)ai->score[i]=1;
                else if(!lethal&&HP(a)*2<maxHP(a))ai->score[i]+=9;
            }else if(lethal&&PARAM(move,27)==7&&ai->score[i]>12)ai->score[i]-=12;
            if(move==last || (last&&!moveKind(last))){
                int cost=move==last?18:5;
                ai->score[i]=ai->score[i]>cost?ai->score[i]-cost:1;
            }
            continue;
        }
        u32 mt=PARAM(move,0);
        // Phantom Force spends a turn even when the target is immune.
        if((move==566 && !EFFECT(7,b))||
           (!bypass&&mt<18&&immune(mt,seen->ability))){
            ai->score[i]=1;continue;
        }
        if(move==264){
            int danger=LAST(b)&&moveKind(LAST(b));
            if(pattern&&style->forecast&&style->confidence>=14)
                danger=moveKind(style->forecast);
            if(other&&LAST(other)&&PARAM(LAST(other),2))danger=1;
            if(danger||last==264||!seen->moves[0]){
                ai->score[i]=1;continue;
            }
        }
        u32 hit=damage(ai->flow,a,b,move);
        // A Choice lock on an entry-only move forces an immediate exit.
        if(!ai->style&&entryOnly(move)&&hit<hp&&choiceItem(a)){ai->score[i]=1;continue;}
        if((move==206||move==610)&&hit>=hp)hit=hp-1; // False Swipe / Hold Back
        if(!hit){
            if((!other||(PARAM(move,27)!=4&&PARAM(move,27)!=5))&&mt<18&&!EFFECT(mt,b))ai->score[i]=1;
            continue;
        }
        int target=PARAM(move,27);
        int collateral=0;
        if(target==4&&ally&&STAT(ally,17)!=140){ // Telepathy
            u32 allyHit=damage(ai->flow,a,ally,move);
            if(allyHit>=HP(ally))collateral=1;
            else if(allyHit*3>=HP(ally))ai->score[i]-=16;
            else if(allyHit)ai->score[i]-=5;
        }
        if(other&&(target==4||target==5)){
            u32 extra=damage(ai->flow,a,other,move);
            if(extra>=HP(other))ai->score[i]+=24;
            else if(extra*3>=HP(other))ai->score[i]+=6;
        }
        if(collateral){ai->score[i]=1;continue;}
        if(ai->score[i]<1)ai->score[i]=1;
#if RETO51_PRECISION
        int acc=reliableAccuracy(a,b,move,seen);
#else
        int acc=PARAM(move,4);
        if(!acc||acc>100)acc=100;
#endif
        int priority=tierOf(move);
        // Separate immediate damage from a reliable two-turn route.
        // Pivots, recoil and high-power attacks can win the first exchange.
        int charge=needsCharge(move,a);
        int immediate=priority>=0&&!reactive(move)&&!charge;
        if(immediate&&ai->score[i]>=70){
            int power=PARAM(move,3);
            int repeat=power>1&&power<=110&&!entryOnly(move)&&!inList(move,noRepeat);
            ours[i]=(Route){hit,priority,acc,repeat};
            if(priority>0)quick|=moveKind(move);
            if(hit*10>=maxHP(b)*6)strong=1;
        }
        if(hit>=hp){
            if(ai->score[i]<70)continue; // Retain native Expert vetoes.
            if(!ai->style&&!immediate){ai->score[i]+=16;continue;}
            int urgent=priorityRisk||speedA<=speedB;
            int first=priority>urgentTier||(priority==urgentTier&&speedA>speedB);
            ai->score[i]+=300+acc+(priority>0?(urgent?24:3):priority<0?-40:0);
            if(!ai->style){
                if(urgentTier!=-8&&first)ai->score[i]+=100;
                if(acc==100&&first){
                    finish=1;
                    ai->score[i]+=200+(!priority&&ours[i].repeat?6:0);
                }
            }
        }else if(ai->score[i]>=85){
            if(!ai->style&&move==252&&seen->ability!=39&&seen->ability!=19)ai->score[i]+=108;
            if(!ai->style&&immediate&&hit*acc>pressure){
                pressure=hit*acc;bestSlot=i;
            }
            ai->score[i]+=hit*2>=hp?7:hit*3>=hp?4:1;
        }
    }
    if(!ai->style&&!finish){
        // Use the minimum roll and accuracy once. Never add a second type
        // bonus: the native damage already contains it.
        if(bestSlot>=0){
            // Override a native type bonus for a much weaker attack, while
            // leaving genuine two-turn routes and emergency priority intact.
            for(int i=0;i<4;i++)if(ours[i].hit&&ours[i].hit*ours[i].accuracy*3<pressure*2&&
                ours[i].priority<=0&&ai->score[bestSlot]<ai->score[i])ai->score[bestSlot]=ai->score[i];
            ai->score[bestSlot]+=ours[bestSlot].repeat||pressure<hp*35?5:25;
        }
        if(quick&&speedA<speedB&&urgentTier==0&&lethal){
            for(int i=0;i<4;i++)if(ours[i].hit&&ours[i].priority>0&&ai->score[i]>85)
                ai->score[i]+=430;
        }
    }
    if(pattern&&!ai->style&&!finish)plan(ai,ours,theirs,danger,pattern,seen);
    if(!ai->style&&boosted(b)){
        for(int i=0;i<4;i++)if(ai->initial[i]>0&&ai->score[i]>=85&&PP(a,i)){
            u16 m=MOVE(a,i);
            if(m==114||m==46||m==18||m==499||m==244)
                ai->score[i]+=80;
        }
    }
    if(!ai->style&&!finish&&pressureType(b,a)<18){
        if(tempo(ai,ours,danger,priorityRisk))return;
        strong=1;
    }
    // Keep confirmed Protect and pivot reads, not speculative setup or RNG.
    breakCycle(ai,pattern);
    if(!finish&&pattern&&ai->style==0&&!boosted(b)&&!pattern->calledBluff&&exploit(ai,lane(ai->selfPos,ai->targetPos),danger,strong&&(!danger||danger*3>=HP(a))?0:quick))return;
    History *reads=lane(ai->selfPos,ai->targetPos);
    if(!ai->style&&(reads->caution&(1u<<reads->age))){
        if(pattern&&!R50_FEEDBACK)pattern->calledBluff=0;
        return;
    }
    int stakes=(R50_VALUE||(R48_PRUDENT&&finish))&&(danger*3>=HP(a)||HP(a)*3<maxHP(a));
    predict(ai,pattern,finish|(stakes<<1));
}
// Estimate entry damage before comparing a bench slot with the active mon.
// Rock effectiveness ranges from 1 (quarter) through 5 (quadruple).
static __attribute__((noinline)) u32 entryCost(P flow,u32 pos,P mon,u32 ability){
    u32 item=itemOf(mon);
    if(ability==98||item==814)return 0; // Magic Guard / Heavy-Duty Boots
    u32 hp=STAT(mon,14),lost=0;
    if(LAYERS(flow,pos,8)){
        u32 rock=EFFECT(5,mon);
        if(rock>=1&&rock<=5){
            lost=hp>>(6-rock);
            if(!lost)lost=1;
        }
    }
    u32 spikes=LAYERS(flow,pos,6);
    if(spikes&&item!=541&&ability!=26&&EFFECT(4,mon)){
        u32 loss=spikes>=3?hp>>2:spikes==2?(hp*10923u)>>16:hp>>3;
        lost+=loss?loss:1;
    }
    return lost;
}
static int lastDrop(P b){
    u16 m=LAST(b);
    return inList(m,dropActions);
}
// Shared by active and reserve checks. A powered hit from the bench is
// evaluated on that mon, not by whether its type chart happens to be green.
// The native helper at 0x21b5880 checks type only, not damage.
static __attribute__((noinline)) u32 immediateHit(P flow,P c,P b,u16 m,Seen *seen,History *h){
    if(!m||!moveKind(m)||reactive(m)||needsCharge(m,c)||
       !effectiveMove(c,b,m,h,seen))return 0;
    if(immune(PARAM(m,0),seen->ability)){
        u32 own=ownAbility(c);
        if(own!=104&&own!=163&&own!=164)return 0;
    }
    u32 hit=damage(flow,c,b,m),hp=HP(b);
    if(hit>=hp)hit=hp-(m==206||m==610);
#if RETO51_PRECISION
    return hit*reliableAccuracy(c,b,m,seen);
#else
    int acc=PARAM(m,4);
    return hit*(acc&&acc<100?acc:100);
#endif
}
// A KO only wins the race if it can act first. Track the highest priority
// among *reliable* lethal moves without mistaking any priority chip for a KO.
static __attribute__((noinline)) u32 benchPressureAt(P flow,P c,P b,Seen *seen,int *tier){
    u32 best=0;
    for(int j=0;j<4;j++)if(PP(c,j)){
        u16 m=MOVE(c,j);
        u32 value=immediateHit(flow,c,b,m,seen,0);
        if(value>best)best=value;
        if(value>=HP(b)*100&&value){
            if(!tier)break;
            int p=tierOf(m);
            if(p>*tier)*tier=p;
        }
    }
    return best;
}
static __attribute__((noinline)) u32 benchPressure(P flow,P c,P b,Seen *seen){
    return benchPressureAt(flow,c,b,seen,0);
}
// Boundless v1.0.1 has 920 move records, including the empty record 0.
// An unknown slot can carry any move in that table, regardless of species.
static __attribute__((noinline)) u16 priorityThreat(P flow,P a,P b,Seen *seen,int finishTier){
    int faster=currentSpeed(a)>currentSpeed(b);
    for(int i=0;i<4;i++){
        u16 move=seen->moves[i];
        if(!seenAttack(a,b,move,seen))continue;
        int tier=tierOf(move);
        if(tier>0&&(tier>finishTier||(tier==finishTier&&!faster))&&
           damage(flow,b,a,move)*6>=HP(a)*5)return move;
    }
    // Current move choices are never available here. In the evidence-led
    // policy the list ends at the four actually observed actions.
    if(R49_KNOWN)return 0;
#if !RETO50_LAYOUT
    int physical=stage(b,0xfc)>=8,special=stage(b,0xfe)>=8;
    if((!physical&&!special)||seen->moves[3])return 0;
    u16 threat=0;
    u32 worst=HP(a)*5;
    Memory *mem=MEMORY;
    if(!mem->priorityCount){
        int n=0;
        for(u16 m=1;m<920;m++)if((signed char)PARAM(m,6)>0&&moveKind(m)&&PARAM(m,3)>1){
            if(n==PRIORITY_CAP){n++;break;}
            mem->priorityMoves[n++]=m;
        }
        mem->priorityCount=n+1;
    }
    int count=mem->priorityCount-1;
    for(int j=0;j<(count>PRIORITY_CAP?919:count);j++){
        u16 move=count>PRIORITY_CAP?j+1:mem->priorityMoves[j];
        int tier=tierOf(move);
        if(tier<=0||tier<finishTier||(tier==finishTier&&faster))continue;
        int kind=moveKind(move);
        if((kind==1?!physical:kind!=2||!special)||PARAM(move,3)<2)continue;
        if((entryOnly(move))&&LAST(b))continue; // First turn only.
        if(EFFECT(PARAM(move,0),a)<=3)continue;
        u32 hit=damage(flow,b,a,move)*6;
        if(hit>=worst){worst=hit;threat=move;}
    }
    return threat;
#endif
    return 0;
}
// Bounded estimate based only on previously seen attack IDs. A blind slot
// carries a fading, neutral risk budget rather than a guessed move from the set.
static u32 revealedReply(P flow,P b,P c,Seen *seen,u32 initial,u32 max){
    int n=0;
    for(;n<4&&seen->moves[n];n++){
        u16 m=seen->moves[n];
        if(!seenAttack(c,b,m,seen))continue;
        u32 incoming=damage(flow,b,c,m);
        if(incoming>initial)initial=incoming;
    }
    if(n<4){
        u32 blind=(max*(4-n))>>(offensive(b)?3:4);
        if(blind>initial)initial=blind;
    }
    return initial;
}
#include "damage-1755.h"
#if RETO49&2
ENTRY int switchChoice(P *client,P a,P b,u8 *slot){
    if(ID(a)<12||!challenge(F(0x219bed4,u32,P)(*client)))
        return F(0x21b5514,int,P,P,P,u8 *)(client,a,b,slot);
    // Native trap, emergency and lock checks precede this discretionary switch.
    P flow=F(0x219e158,P,P)(*client);
    u16 turn=F(0x21abc78,u16,P)(flow);
    u32 style=F(0x219bd80,u32,P)(*client);
    u32 self=1,target=0;
    if(style==1){
        self=F(0x219c5f8,u8,P,P,u8)(*client,client[1],ID(a));
        target=F(0x219c5f8,u8,P,P,u8)(*client,client[1],ID(b));
        if(self>3||target>3||!(self&1)||(target&1))return 0;
    }
    u32 index=(self&2)>>1;
    int recent=MEMORY->switched[index]&&(u16)(turn-MEMORY->switchedAt[index])<=1;
    if(recent)return 0;
    u8 usable[4];
    F(0x21b4a24,u8,P,P,u8 *)(client,a,usable);
    u32 best=0,fin=0,hp=HP(b)*100;
    Seen *seen=observe(b);
    History *h=lane(self,target);
    if(style<=1)learn(h,flow,a,b,turn,target,style==1,seen);
    int coverage=0,matchup=0,category=0,tier=0;
    for(int i=0;i<4;i++)if(usable[i]&&PP(a,i)){
        u16 move=MOVE(a,i);
        u32 hit=immediateHit(flow,a,b,move,seen,h);
        if(!hit)continue;
        u32 mt=PARAM(move,0);
        if(mt>=18||EFFECT(mt,b)>=3)coverage=1;
        if(mt<18&&EFFECT(mt,b)!=3)matchup=1;
        int priority=tierOf(move);
        if(priority>0&&hit>fin)fin=hit;
        if(priority>tier&&hit>=hp)tier=priority;
        if(hit>best){best=hit;category=moveKind(move);}
    }
    u16 urgent=style?0:priorityThreat(flow,a,b,seen,tier);
    int drop=stage(a,category==2?0xfe:0xfc);
    int setup=boostClass(LAST(b))||stage(b,0xfc)>=8||stage(b,0xfe)>=8;
    int reset=!style&&best*2<hp&&
        (drop<=4||(drop==5&&lastDrop(b))||stage(a,0xfd)<=4||stage(a,0xff)<=4||
         stage(a,0x100)<=4||stage(a,0x101)<=4||setup);
    if(!urgent&&!reset&&!setup&&style==0&&best<hp&&opening(h)&&HP(a)*2>maxHP(a)){
        int safe=1;
        for(int k=0;k<4&&seen->moves[k];k++){
            u16 m=seen->moves[k];
            if(moveKind(m)){
                u32 hit=damage(flow,b,a,m);
                if(hit*12>=HP(a)*5||(opening(h)==1&&hit*5>HP(a)))safe=0;
            }
        }
        int attacks=0;
        for(int i=0;i<4;i++){
            u16 m=MOVE(a,i);
            if(usable[i]&&m&&PP(a,i)&&PARAM(m,3)>1)attacks|=moveKind(m);
        }
        if(safe&&!boostClass(LAST(a)))for(int i=0;i<4;i++){
            u16 m=MOVE(a,i);
            if(usable[i]&&m&&PP(a,i)&&effectiveMove(a,b,m,h,seen)&&(boostClass(m)&attacks))return 0;
        }
    }
    u16 expected=style<=1?h->forecast:0;
    int window=expected&&h->confidence>=14&&!moveKind(expected)&&
        (guardMove(expected)||PARAM(expected,27)==7);
    Seen *second=0;
    if(style==1){
        P other=F(0x219d188,P,P,u8)(client[1],target^2);
        if(other&&HP(other)){
            second=observe(other);
            History *partner=lane(self,target^2);
            learn(partner,flow,a,other,turn,target^2,1,second);
            if(!partner->forecast||moveKind(partner->forecast))window=0;
            for(u32 i=0;i<4;i++){
                u16 m=MOVE(a,i);
                if(usable[i]&&PP(a,i)&&immediateHit(flow,a,other,m,second,partner)>=HP(other)*100)return 0;
            }
        }
    }
    u16 threat=LAST(b);
    if(!window&&expected&&moveKind(expected)&&h->confidence>=14)threat=expected;
    // A nominal KO is not secure when the opponent can act first.
    int slower=currentSpeed(a)<currentSpeed(b),faster=currentSpeed(a)>currentSpeed(b);
    int weak=!style&&typeEdge(b,a);
    int stalled=!style&&(pressureType(b,a)<18?
        (weak||(!faster&&best<hp)||best*2<hp):
        (matchup&&best<maxHP(b)*(faster?40:60)));
    if(urgent){threat=urgent;window=0;}
    int wall=urgent||reset||(!coverage&&best*2<hp)||stalled;
    if(!urgent&&!window&&best>=hp&&(!slower||(!stalled&&!typeEdge(b,a))||fin>=hp))return 0;
    if(!window&&!seenAttack(a,b,threat,seen)){
        if(!wall)return 0;
        threat=0;
        for(int k=0;k<4&&seen->moves[k];k++)
            if(seenAttack(a,b,seen->moves[k],seen)){threat=seen->moves[k];break;}
    }
    if(window&&!guardMove(expected)&&best*2>=hp)return 0;
    u32 type=!threat&&!style?pressureType(b,a):!threat?18:threat!=LAST(b)?PARAM(threat,0):F(0x21bbfb0,u8,P)(b);
    if(type>=18&&!window&&!wall)return 0;
    u32 risk=type<18?EFFECT(type,a):3;
    int pivot=!style&&!urgent&&!window&&type<18&&(!reset||(setup&&drop>=6));
    if(!window&&!wall&&(risk<3||(risk==3&&best*3>=hp)))return 0;
    if(window&&best*2>=hp&&faster)return 0;
    u8 slots[6];
    u32 n=F(0x21b5bec,u32,P,u8 *)(client,slots),high=0;
    if(n>6)return 0;
    for(u32 i=0;i<n;i++){
        u32 j=slots[i];
        if(F(0x21b4dc4,int,P,u32)(client,j))continue;
        P c=F(0x219d4f4,P,P,u32)(client[0x120/4],j);
        if(!c||!HP(c))continue;
        u32 own=ownAbility(c);
        u32 eff=type>=18?3:immune(type,own)?0:EFFECT(type,c);
        if(pivot){
            if(risk<3||stage(a,0xfc)>6||stage(a,0xfe)>6)continue;
            if(eff>=3&&!(weak&&slower&&best>=hp&&currentSpeed(c)>currentSpeed(b)))continue;
        }
        if(eff>=(wall||window?4:3)||(urgent&&eff>=3))continue;
        u32 life=HP(c),max=maxHP(c),entry=entryCost(flow,self,c,own);
        if(life<=entry)continue;
        u32 available=life-entry;
        if((window||stalled?available*100<=max*R49_MIN_SAFE:available*4<=max))continue;
        if(seen->lastOut==1+ID(c)||(!style&&MEMORY->switched[index]==1+ID(c)&&
           (u16)(turn-MEMORY->switchedAt[index])<=2&&!urgent))continue;
        int exposed=0;
        for(u32 t=0;t<18;t++)if(((seen->types|(second?second->types:0))&(1u<<t))&&!immune(t,own)&&EFFECT(t,c)>3)exposed=1;
        if(exposed)continue;
        int fast=currentSpeed(c)>currentSpeed(b);
        if(reset&&setup&&!fast&&eff>=3)continue;
        u32 attack=benchPressure(flow,c,b,seen);
        if(!attack)continue;
        int good=attack>=HP(b)*R49_MIN_ATTACK;
        if(!window&&eff&&seenAttack(c,b,threat,seen)){
            u32 debit=damage(flow,b,c,threat)*6;
            if(debit>=available*(fast?5:3))continue;
            if(R49_ENTRY&&(attack<hp||!fast)&&debit*2>=available*5)continue;
        }
        if(pivot){
            // Give weight to actual damage and speed, not merely a green type.
            if(eff>=3||(!good&&(!fast||attack<=best)))continue;
            u32 score=good*8+fast*6+(eff==0?6:0)+(attack>=hp?12:0);
            if(available*4>=max*3)score+=3;
            if(score>high){*slot=j;high=score;}
            continue;
        }
        if(!good&&(!stalled||eff>=3||!fast))continue;
        u32 score=good?(window?4:(3-eff)*4)+((HP(c)-entry)*2>=maxHP(c))+
            fast*8+(entry==0?2:0)+(eff<3?15:0):1;
        if((HP(c)-entry)*4>=maxHP(c)*3)score+=10;
        if(!style&&good)score+=attack>=hp?24:attack*4>=hp*3?12:4;
        if(!style&&typeEdge(b,c)&&eff>=3)continue;
        if(!style&&HP(c)*3<maxHP(c)&&!fast&&eff)continue;
        if(score>high){*slot=j;high=score;}
    }
    if(high){seen->lastOut=1+ID(a);MEMORY->switchedAt[index]=turn;MEMORY->switched[index]=1+ID(a);}
    return high!=0;
}
#else
ENTRY int switchChoice(P *client,P a,P b,u8 *slot){
    if(ID(a)<12||!challenge(F(0x219bed4,u32,P)(*client)))
        return F(0x21b5514,int,P,P,P,u8 *)(client,a,b,slot);
    // Native trap, emergency and lock checks precede this discretionary switch.
    P flow=F(0x219e158,P,P)(*client);
    u16 turn=F(0x21abc78,u16,P)(flow);
    u32 style=F(0x219bd80,u32,P)(*client);
    u32 self=1,target=0;
    if(style==1){
        self=F(0x219c5f8,u8,P,P,u8)(*client,client[1],ID(a));
        target=F(0x219c5f8,u8,P,P,u8)(*client,client[1],ID(b));
        if(self>3||target>3||!(self&1)||(target&1))return 0;
    }
    u32 index=(self&2)>>1;
    int recent=MEMORY->switched[index]&&(u16)(turn-MEMORY->switchedAt[index])<=1;
    if(recent)return 0;
    u8 usable[4];
    F(0x21b4a24,u8,P,P,u8 *)(client,a,usable);
    Seen *seen=observe(b);
    History *h=lane(self,target);
    if(style<=1)learn(h,flow,a,b,turn,target,style==1,seen);
#if D55_ENABLED
    if(D55_DEFENSIVE&&!style){
        u32 shown=F(0x21e04ec,u8,u8)(target);
        if(shown)seen->ability=shown;
    }
#endif
    u32 hp=HP(b)*100,best=0;
    int disrupt=0;
    int finishTier=0,category=0,resisted=0;
    for(int i=0;i<4;i++)if(usable[i]&&PP(a,i)){
        u16 move=MOVE(a,i);
        if(R50_PRESSURE&&inList(move,denial)&&effectiveMove(a,b,move,h,seen))disrupt=1;
        u32 hit=immediateHit(flow,a,b,move,seen,h);
        if(hit>best){best=hit;category=moveKind(move);}
        if(hit>=hp){
            int tier=tierOf(move);
            if(tier>finishTier)finishTier=tier;
        }
        if(move&&moveKind(move)&&PARAM(move,0)<18&&EFFECT(PARAM(move,0),b)<3)resisted=1;
    }
    int drop=stage(a,category==2?0xfe:0xfc);
    u32 theirSpeed=currentSpeed(b);
    int slower=currentSpeed(a)<theirSpeed,weak=!style&&typeEdge(b,a);
    u16 urgent=style?0:priorityThreat(flow,a,b,seen,finishTier);
    if(!urgent&&best>=hp&&(!slower||!weak||finishTier))return 0;
    // A very weak line is not a threat; while neutral, demand a fast finish.
    int reposition=!style&&((R50_PRESSURE&&!disrupt&&best<hp/4&&
        ((RETO51_REPOSITION==8?best<hp/8:best*RETO51_REPOSITION<hp)||boostClass(LAST(b))||boosted(b)))||
        (R50_CHOICE&&!best&&boostClass(LAST(a))&&choiceItem(a)&&!condition(a,19)&&ownAbility(a)!=103));
#ifdef SHOWDOWN_TEST
    M(a)[59]=reposition;
    M(a)[60]=best;
#endif
    int reset=reposition||(!style&&best*2<hp&&
        (drop<=4||(drop==5&&lastDrop(b))||stage(a,0xfd)<=4||stage(a,0xff)<=4||
         stage(a,0x100)<=4||stage(a,0x101)<=4||boosted(b)));
    // Preserve a learned setup window. rankMoves rechecks damage and HP.
    if(!style&&!urgent&&!reset&&opening(h)>1&&HP(a)*2>maxHP(a))return 0;
    u16 expected=style<=1?h->forecast:0;
    int window=expected&&h->confidence>=14&&!moveKind(expected)&&
        (guardMove(expected)||PARAM(expected,27)==7);
    Seen *second=0;
    if(style==1){
        P other=F(0x219d188,P,P,u8)(client[1],target^2);
        if(other&&HP(other)){
            second=observe(other);
            History *partner=lane(self,target^2);
            learn(partner,flow,a,other,turn,target^2,1,second);
            if(!partner->forecast||moveKind(partner->forecast))window=0;
            for(u32 i=0;i<4;i++){
                u16 m=MOVE(a,i);
                if(usable[i]&&PP(a,i)&&immediateHit(flow,a,other,m,second,partner)>=HP(other)*100)return 0;
            }
        }
    }
    u16 threat=urgent?urgent:window?0:expected&&h->confidence>=14?expected:LAST(b);
    if(urgent||(!style&&h->pivot))window=0;
    if(window&&!guardMove(expected)&&best*2>=hp)return 0;
    if(R49_VISIBLE&&!style&&!urgent&&!window&&(threat!=expected||h->confidence<16||!seenAttack(a,b,threat,seen))){
        u32 worst=0;
        for(int k=0;k<4&&seen->moves[k];k++){
            u16 m=seen->moves[k];
            if(!seenAttack(a,b,m,seen))continue;
            u32 taken=damage(flow,b,a,m);
            if(taken>worst){worst=taken;threat=m;}
        }
    }
    int known=seenAttack(a,b,threat,seen);
    if(R49_HOLD&&!style&&!window&&!urgent&&!reset&&known&&best*2>=hp&&
       damage(flow,b,a,threat)*(slower?12:6)<HP(a)*5)return 0;
    int type=style?18:pressureType(b,a);
    if(known)type=threat==LAST(b)?F(0x21bbfb0,u8,P)(b):PARAM(threat,0);
    int risk=type<18?EFFECT(type,a):3;
    int danger=weak||risk>3||urgent;
    // Extra defensive trigger only for an observed damaging threat. A
    // typing guess alone is not a reason to burn a switch turn.
    int observedRisk=D55_DEFENSIVE==2&&!style&&known&&
                 damage(flow,b,a,threat)*5>=HP(a)*3;
    // Do not pay a whole turn for a merely neutral matchup or surrender
    // an existing boost. Under pressure, seek a resistance that hits back.
    if(!window&&!urgent&&!reset&&!observedRisk){
        if(!style&&offensive(a))return 0;
        if(!danger&&((!resisted&&type>=18)||best*2>=hp||risk<3))return 0;
    }
    u8 slots[6];
    u32 n=F(0x21b5bec,u32,P,u8 *)(client,slots),high=0;
    if(n>6)return 0;
#if D55_ENABLED
    if(D55_DEFENSIVE&&D55_DEFENSIVE<3&&!style)
        return defensive55(client,flow,a,b,seen,h,usable,slots,n,slot,self,index,turn,urgent,0);
#endif
    u32 future=0,any=0,shared=0,masks[6],choices[6];
    if(R48_TEAM&&!style){
        for(int k=0;k<12;k++)if(k!=ID(b)&&SEEN[k].hp)future|=SEEN[k].types;
        future&=~seen->types;
    }
    for(u32 i=0;i<n;i++){
        if(R48_TEAM&&future){masks[i]=0;choices[i]=0;}
        u32 j=slots[i];
        if(F(0x21b4dc4,int,P,u32)(client,j))continue;
        P c=F(0x219d4f4,P,P,u32)(client[0x120/4],j);
        if(!c||!HP(c))continue;
        u32 own=ownAbility(c);
        u32 eff=type>=18?3:immune(type,own)?0:EFFECT(type,c);
        int fast=currentSpeed(c)>theirSpeed;
        if(eff>=4||(!style&&typeEdge(b,c)&&eff))continue;
        if(eff>=3&&!window&&type<18&&(urgent||(!reposition&&offensive(b))||
           (!reset&&!(weak&&slower&&best>=hp&&fast))))continue;
        if(seen->lastOut==1+ID(c))continue;
        if(!style&&MEMORY->switched[index]==1+ID(c)&&
           (u16)(turn-MEMORY->switchedAt[index])<=2&&!urgent)continue;
        u32 life=HP(c),max=maxHP(c),entry=entryCost(flow,self,c,own);
        if(life<=entry||((!R48_ENTRY||style)&&(!R49_CLOSER||style)&&(life-entry)*100<=max*50))continue;
        // Budget minimum rolls conservatively and separate entering from acting.
        u32 incoming=!window&&eff&&(R49_VISIBLE?seenAttack(c,b,threat,seen):known)?damage(flow,b,c,threat):0;
        u32 reply=R48_UNKNOWN&&!style?revealedReply(flow,b,c,seen,incoming,max):incoming;
        if(!window&&!(R48_ENTRY&&!style)&&reply*6>=(life-entry)*(fast?5:3))continue;
        int exposed=0;
        for(u32 t=0;t<18;t++)if(((seen->types|(second?second->types:0))&(1u<<t))&&!immune(t,own)&&EFFECT(t,c)>3)exposed=1;
        if(exposed)continue;
        u32 attack=benchPressure(flow,c,b,seen);
        if(!attack)continue;
        if(reposition&&(attack<hp/2||(!window&&eff>=3&&(!fast||attack<hp))))continue;
        if(!style&&R49_CLOSER&&(life-entry)*2<=max&&
           !(fast&&eff<3&&attack>=hp&&(!urgent||!eff)&&(!eff||known)))continue;
        int good=attack>=HP(b)*RETO_ATTACK;
        if(!good&&(!fast||eff>=3||attack<=best))continue;
        if(!danger&&!reset&&!window&&type<18&&((!fast&&eff)||attack<=best*2))continue;
        u32 score=(3-eff)*12+fast*12+good*10+(attack>=hp?20:0);
        if(R48_ENTRY&&!style){
            // In a two-turn line a fast mon still takes a reply unless it
            // finishes immediately; a slow mon must allow another hit first.
            u32 debit=(window?0:reply)+((!fast||attack<hp)?reply:0);
            if(debit*6>=(life-entry)*5)continue;
            u32 left=(life-entry)*5-debit*6;
            // Round residual HP down, as in the direct quotient, without an ARM division helper.
            if(left>=5*((max+1)>>1))score+=8;
            if(left>=5*((max*3+3)>>2))score+=6;
            if(left<5*((max+3)>>2)&&!urgent&&attack<hp)continue;
        }else if((life-entry)*4>=max*3)score+=6;
        if(R48_TEAM&&future){
            for(int t=0;t<18;t++)if((future&(1u<<t))&&(immune(t,own)||EFFECT(t,c)<3))
                masks[i]|=1u<<t;
            shared|=any&masks[i];any|=masks[i];choices[i]=score;
        }else if(score>high){
            *slot=j;high=score;
#ifdef SHOWDOWN_TEST
            M(a)[61]=attack;
#endif
        }
    }
    if(R48_TEAM&&future)for(u32 i=0;i<n;i++)if(choices[i]){
        u32 score=choices[i]-((masks[i]&~shared)?(choices[i]>9?9:choices[i]-1):0);
        if(score>high){*slot=slots[i];high=score;}
    }
#if D55_ENABLED
    if(D55_DEFENSIVE>=3&&!style&&high)
        return defensive55(client,flow,a,b,seen,h,usable,slots,n,slot,self,index,turn,urgent,
#if RETO57
            // The learner may not take away the engine's escape from
            // dangerous setup, nor leave an active with negligible output.
            1+2*(!reposition&&best*3>=hp)
#else
            1
#endif
        );
#endif
    if(high){seen->lastOut=1+ID(a);MEMORY->switchedAt[index]=turn;MEMORY->switched[index]=1+ID(a);}
    return high!=0;
}
#endif
// Singles after a faint. Zero reproduces the previous replacement score for
// historical tests; doubles keep that score even in the current release.
#ifndef RETO53
#define RETO53 1
#endif
// The screening harness supplies all twelve coefficients together.
#ifndef R_KO
#define R_KO 24
#define R_CHUNK 24
#define R_SPEED 24
#define R_KEEP 2
#define R_RESIST 12
#define R_WEAK 20
#define R_FIRST 0
#define R_DIE 75
#define R_TRADE 25
#define R_BULK 24
#define R_STRONG 0
#define R_MIN_HIT 45
#endif
// The native replacement sorter has already filtered out unavailable slots.
// Reorder only its legal list, preserving original ties and the active lead.
ENTRY void replacements(P *client,u8 *slots,u32 n,P b){
    F(0x21b5c4c,void,P,u8*,u32,P)(client,slots,n,b);
    if(n<2||n>6||!b||ID(b)>=12||!challenge(F(0x219bed4,u32,P)(*client)))return;
    u32 style=F(0x219bd80,u32,P)(*client);
    if(style>1)return;
    const int duel=RETO53&&!style;
#if D55_ENABLED
    const int scan=D55_FORCED&&duel&&activeFainted55(client);
#endif
    u32 hp=HP(b);
    if(duel&&!hp)return; // Double faint: no live target to race against.
    u32 foeSpeed=currentSpeed(b);
    Seen *seen=observe(b);
    if(!seen->types&&style)return;
#if D55_ENABLED
    if(scan){
        u32 shown=F(0x21e04ec,u8,u8)(0);
        if(shown)seen->ability=shown;
    }
#endif
    P flow=F(0x219e158,P,P)(*client);
    // Save a unique resistance to a different revealed opponent when
    // two replacements are otherwise close. Count only viable entries.
    u32 future=0,covered=0,shared=0,masks[6];
    int scores[6];
    if(!style){
        u32 foe=ID(b);
        for(int k=0;k<12;k++)if(k!=foe)future|=SEEN[k].types;
        future&=~seen->types;
    }
    int best=-1000;u32 pick=0;
    for(u32 i=0;i<n;i++){
        scores[i]=-1000;
        masks[i]=0;
        P c=F(0x219d4f4,P,P,u32)(client[0x120/4],slots[i]);
        if(!c||!HP(c))continue;
        u32 own=ownAbility(c),cost=entryCost(flow,1,c,own);
        u32 life=HP(c);
        if(life<=cost)continue;
        int score;
        u32 remaining=life-cost,max=maxHP(c),cover=own;
        u32 speed=currentSpeed(c);
        if(duel&&(seen->ability==104||seen->ability==163||seen->ability==164))cover=0;
#if D55_ENABLED
        Plan55 attack55={0};
        if(scan)attack55=attackPlan55(flow,c,b,seen,0,0,remaining,0);
        if(scan&&D55_FORCED==1){
            score=attack55.value/2-(speed>128?128:speed)/16;
            if(!attack55.viable)score-=20;
        }else
#endif
        {
        int tier=-128;
        u32 attack=benchPressureAt(flow,c,b,seen,&tier);
        int fast=speed>foeSpeed;
        int lethal=attack&&attack>=hp*100;
        score=lethal?(duel?R_KO:32):
            attack>=hp*(duel?R_MIN_HIT:RETO_ATTACK)?(duel?R_CHUNK:12):attack?0:-65;
        if(fast&&attack)score+=duel?R_SPEED:(R49_REPLACE?28:RETO_FAST);
        int risk=exposure(b,c);
        if(risk>3)score-=duel?R_WEAK:32;
        if(risk<3)score+=duel?R_RESIST:45;
        // Keep a fast closer in reserve when a slower replacement is viable.
        int keep=duel?R_KEEP:(R49_REPLACE?3:1);
        if(keep>=2||(keep==1&&!seen->types))score-=(speed>128?128:speed)>>(keep==3?1:2);
        if(remaining*4>=max*3)score+=12;
        if(remaining*4<max)score-=2;
        if(duel){
            if(fast&&lethal)score+=R_FIRST;
            if(attack>=hp*75)score+=R_STRONG;
            if(R_DIE|R_TRADE|R_BULK){
                u32 answer=0;
                for(int k=0;k<4&&seen->moves[k];k++){
                    u16 m=seen->moves[k];
                    if(!seenAttack(c,b,m,seen)||immune(PARAM(m,0),cover))continue;
                    int priority=tierOf(m);
                    if(lethal&&(tier>priority||(tier==priority&&fast)))continue;
                    u32 d=damage(flow,b,c,m);
                    if(d>answer)answer=d;
                }
                // Native estimates use minimum rolls. Leave one sixth of
                // post-hazard HP as a margin; never assume a speed tie is won.
                if(answer*6>=remaining*5)score-=R_DIE;
                else if(!fast&&!lethal&&answer*12>=remaining*5)score-=R_TRADE;
                else if(answer&&answer*4<remaining)score+=R_BULK;
            }
        }
#if D55_ENABLED
        // The narrowest variants never substitute a guess while all
        // four opposing slots are still unknown.
        if(scan&&(D55_FORCED<4||seen->moves[0]))
            score+=attack55.value/(D55_FORCED==2||D55_FORCED==5?4:8);
#endif
        }
        for(int t=0;t<18;t++)if(seen->types&(1u<<t)){
            u32 eff=immune(t,cover)?0:EFFECT(t,c);
            int weight=LAST(b)&&F(0x21bbfb0,u8,P)(b)==t?2:1;
            score+=weight*(eff>3?-7:eff==3?0:eff?3:5);
        }
        scores[i]=score;
        for(int t=0;t<18;t++)if((future&(1u<<t))&&(immune(t,own)||EFFECT(t,c)<3))
            masks[i]|=1u<<t;
        shared|=covered&masks[i];
        covered|=masks[i];
    }
    for(u32 i=0;i<n;i++){
        int score=scores[i]-((masks[i]&~shared)?(R49_REPLACE&&!R49_RESERVE_GUARD?3:7):0);
        if(score>best){best=score;pick=i;}
    }
    u8 tmp=slots[0];slots[0]=slots[pick];slots[pick]=tmp;
}
#ifndef SIX_TEST
__attribute__((naked,used)) void setupHook(void){
    __asm__ volatile("push {r2,r3,r5,lr}\nmovs r0,r4\nldr r1,[r4,#64]\nbl expertFlags\nstr r0,[r4,#64]\nmovs r1,#4\npop {r2,r3,r5,pc}");
}
__attribute__((naked,used)) void scoreHook(void){
    __asm__ volatile("push {r2,r3,r4,lr}\nmovs r0,r5\nbl rankMoves\nldr r0,[r5,#4]\nmovs r1,#0\npop {r2,r3,r4,pc}");
}

#endif
