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
#define PARAM F(0x2021280,int,u16,u32)
#ifndef SIX_TEST
static __attribute__((noinline)) int moveValue(u16 move,u32 key){return PARAM(move,key);}
#undef PARAM
#define PARAM moveValue
#endif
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
#define SEEN ((Seen *)0x02186320)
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
        if(type<18&&PARAM(move,2))s->types|=1u<<type;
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
    u8 incoming,type,count,stall,calledBluff;
} Pattern;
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
typedef struct {History lane[4];u16 switchedAt[2];u8 switched[2];} Memory;
#ifdef SIX_TEST
static Memory memory;
#define MEMORY (&memory)
#define ROLL(ai) roll
#else
#define MEMORY ((Memory *)0x02186440)
_Static_assert(sizeof(Seen)*13<=0x120,"roster must fit before history");
_Static_assert(sizeof(Memory)<=0x723c-0x6e40,"history must fit before version");
#define ROLL(ai) (*(u32 *)((u8 *)ai+0xcc))
#endif
_Static_assert(sizeof(Memory)<=0x800,"overlay memory");
#define MATCH(t,pair) F(0x21bd1b0,u32,u32,u32)(t,pair)
static __attribute__((noinline)) History *lane(u32 self,u32 target){
    return &MEMORY->lane[(self&2)+((target&2)>>1)];
}
static __attribute__((noinline)) int guardMove(u16 m){
    return m==182||m==197||m==588||m==596||m==661||m==792||m==852||m==908;
}
// Weighted suffix matching, including variable-length sequences and health
// context. Require independent examples, reward successful recent forecasts.
static __attribute__((noinline)) void forecast(History *h,u8 context){
    int best=0,second=0,examples=0;
    u16 next=0;
    for(int i=15;i>=0&&h->log[i];i--){
        u16 token=h->log[i];
        int score=0,n=0,matched=0;
        for(int j=15;j>=0&&h->log[j];j--){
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
        }else if(token!=next&&score>second)second=score;
    }
    // A twice repeated cycle is stronger evidence than raw popularity.
    for(int len=1;len<=6;len++){
        int k=0;
        while(k<len&&h->log[15-k]&&h->log[15-k]==h->log[15-len-k])k++;
        if(k==len){
            next=h->log[16-len];best=32;second=0;examples=2;break;
        }
    }
    int margin=best-second+h->success*2-h->miss*5;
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
            if(LAST(b)&&PARAM(LAST(b),2)&&lost*8<=STAT(a,14)&&!guardMove(LAST(a))){
                if(h->dry<3)h->dry++;
            }else h->dry=0;
            if(LAST(b)&&PARAM(LAST(b),2)&&lost*4<=STAT(a,14)&&h->weak<4)h->weak++;
        }
        if(lost*3>=STAT(a,14)){h->weak=0;h->penalty=3;}
    }
    h->visited|=1u<<foe;
    h->invested=0;
    if(continuous&&h->actor==actor){
        Pattern *old=&h->mon[h->foe-1];
        u16 move=LAST(a);
        u32 type=F(0x21bbfb0,u8,P)(a);
        if(h->foe!=foe&&(doubles||h->pivot)&&move&&PARAM(move,2)&&type<18&&
           (!doubles||F(0x21bbfc4,u8,P)(a)==pos||PARAM(move,27)==4||PARAM(move,27)==5)){
            u16 pair=F(0x21baffc,u16,P)(b);
            if(old->incoming==foe&&h->predicted)old->calledBluff=0;
            else if((MATCH(type,pair)<3&&MATCH(type,pair)<MATCH(type,h->previousPair))||immune(type,seen->ability)){
                if(old->incoming!=foe||old->type!=type){old->count=0;old->calledBluff=0;}
                old->incoming=foe;old->type=type;
                if(old->count<3)old->count++;
            }else if(old->count)old->count--;
            if(old->incoming==foe){old->pair=pair;old->ability=seen->ability;}
        }else if(h->foe==foe&&old->count){
            // A stay on our coverage read is evidence for a counter-read.
            if(h->predicted)old->calledBluff=1;
            else old->count--;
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
            if(m&&PARAM(m,2))h->offense++;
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
        }
        for(int i=0;i<15;i++){h->log[i]=h->log[i+1];h->context[i]=h->context[i+1];}
        // Learn the move preceding Protect per opponent, across switches.
        if(guardMove(used)&&h->log[14]&&!guardMove(h->log[14]))p->guardAfter=h->log[14];
        else if(used&&h->log[14]==p->guardAfter)p->guardAfter=0;
        h->log[15]=used;h->context[15]=h->lastContext;
        if(used&&!PARAM(used,2)){if(p->stall<3)p->stall++;}
        else p->stall=0;
    }
    u8 context=(HP(b)*2<=STAT(b,14))|((HP(a)*2<=STAT(a,14))<<1);
    forecast(h,context);
    h->lastContext=context;
    h->previousPair=F(0x21baffc,u16,P)(b);
    h->turn=turn;h->foe=foe;h->actor=actor;h->predicted=0;
    return p;
}
// BattleMon stage bytes are neutral at 6.
static __attribute__((noinline)) int entryOnly(u16 m){return m==252||m==660;}
static int stage(P mon,int offset){
#ifdef SHOWDOWN_TEST
    return M(mon)[32+offset-0xfc];
#elif defined(SIX_TEST)
    return offset==0xfc?6-M(mon)->drop+2*M(mon)->stage:6;
#else
    return ((u8*)mon)[offset];
#endif
}

// Use current stages regardless of their source. Never replay a past boost.
static __attribute__((noinline)) int offensive(P b){
    return stage(b,0xfc)>6||stage(b,0xfe)>6;
}
static __attribute__((noinline)) int boosted(P b){
    return offensive(b)||stage(b,0x100)>6||stage(b,0xfd)>6||stage(b,0xff)>6;
}
static int boostClass(u16 m);
static __attribute__((noinline)) void breakCycle(AI *ai,Pattern *p){
    if(!p)return;
    History *h=lane(ai->selfPos,ai->targetPos);
    u16 next=h->forecast;
    // A one-step read can guide a move, never force a switch by itself.
    if(!ai->style&&p->guardAfter&&p->guardAfter==LAST(ai->target)&&h->confidence<15)next=182;
    if(next&&PARAM(next,2)&&h->confidence>=15){
        // Reward a priority finish or a defensive turn against observed lethal damage.
        if(damage(ai->flow,ai->target,ai->self,next)>=HP(ai->self)){
            for(int i=0;i<4;i++){
                u16 m=MOVE(ai->self,i);
                if(!m||ai->initial[i]<=0||ai->score[i]<80||!PP(ai->self,i))continue;
                if(guardMove(m)&&LAST(ai->self)!=m)ai->score[i]+=8;
                if(PARAM(m,2)&&(signed char)PARAM(m,6)>0)ai->score[i]+=8;
            }
        }
        return;
    }
    // A defensive player tends to provide more opportunities for Taunt.
    if(p->stall<2&&(!next||PARAM(next,2))&&
       !(p->stall&&h->passive>=4&&h->passive>h->offense*2))return;
    int guard=guardMove(next);
    if(guard&&ai->style==1){
        // Redirect attention to the other foe if one is likely to Protect.
        P other=F(0x21819fc,P,P,u8)(ai,ai->targetPos^2);
        if(other&&HP(other))for(int j=0;j<4;j++){
            u16 m=MOVE(ai->self,j);
            if(m&&m!=364&&PARAM(m,2)&&PARAM(m,27)<4&&ai->score[j]>1)
                ai->score[j]=ai->score[j]>480?88:ai->score[j]/2;
        }
    }
    int best=-1,score=0;
    for(int i=0;i<4;i++){
        if(ai->initial[i]<=0||ai->score[i]<=1)continue;
        u16 m=MOVE(ai->self,i);
        if(!m||!PP(ai->self,i))continue;
        // Sucker Punch and damage counters fail on passive turns.
        if(m==389||m==68||m==243||m==368){ai->score[i]=1;continue;}
        if(ai->score[i]>score)score=ai->score[i];
        if(ai->score[i]<88||m==LAST(ai->self)||PARAM(m,2)&&m!=364)continue;
        if(guard){
            if(m==364){best=i;continue;} // Feint
            if((best<0||MOVE(ai->self,best)!=364)&&(boostClass(m)||m==446||m==164||PARAM(m,26)>0))best=i;
        }else if(m==269||m==227)ai->score[i]+=20; // Taunt or Encore
    }
    if(guard&&best>=0&&(ROLL(ai)&3)!=3)ai->score[best]=score+16;
}
static __attribute__((noinline)) void predict(AI *ai,Pattern *p){
    // Require two independent examples before committing to coverage.
    if(!p||!p->count)return;
    // A single scouted switch is a soft read, never a reason to throw a KO.
    int probe=p->count==1;
    if(probe&&(ai->style||!(ROLL(ai)&1)))return;
    if(p->calledBluff){
        // Keep the direct attack on the next repeat, then reassess.
        p->calledBluff=0;
        return;
    }
    int top=-1,best=0,value=0,choice=-1;
    for(int i=0;i<4;i++){
        if(ai->initial[i]<=0||ai->score[i]<=1)continue;
        u16 m=MOVE(ai->self,i);
        if(!m||!PP(ai->self,i))continue;
        if(ai->score[i]>best){best=ai->score[i];top=i;}
        if(!PARAM(m,2)||m==389||m==252||m==68||m==243||m==368)continue;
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
    if(m==508||m==837||m==14||m==349||m==339||m==468||m==489)return 1;
    if(m==347||m==417||m==483||m==294)return 2;
    if(m==74||m==504||m==526)return 3;
    return 0;
}
static __attribute__((noinline)) int exploit(AI *ai,History *h,u32 danger,u32 force){
    int confidence=opening(h);
    P a=ai->self;
    // When trapped in a poor matchup, consider boosting into priority.
    int probe=!confidence;
    if(probe){
        if(!force||h->penalty||h->caution||HP(a)*3<STAT(a,14)*2)return 0;
        confidence=2;
    }
    if(confidence==1&&danger*5>HP(a))return 0;
    if(!confidence||danger*5>=HP(a)*3||HP(a)*3<=STAT(a,14))return 0;
    int attacks=0,top=0,best=-1,value=0;
    for(int i=0;i<4;i++){
        u16 m=MOVE(a,i);
        if(!m||ai->initial[i]<=0||!PP(a,i))continue;
        if(ai->score[i]>top)top=ai->score[i];
        if(ai->score[i]>1&&PARAM(m,3)>1)attacks|=PARAM(m,2);
    }
    // A likely KO takes precedence except against a very reliable loop.
    if(top>=370&&(confidence<11||!h->weak))return 0;
    for(int i=0;i<4;i++){
        u16 m=MOVE(a,i);
        if(!m||ai->initial[i]<=0||ai->score[i]<88||!PP(a,i)||PARAM(m,2)||m==LAST(a))continue;
        int merit=0;
        if(boostClass(m)&attacks){
            if((boostClass(m)&1&&stage(a,0xfc)>=9)||(boostClass(m)&2&&stage(a,0xfe)>=9))continue;
            merit=32+(m==504||m==483||m==349?6:0);
        }else if(m==191||m==390||m==446||m==564){
            if((m==191&&LAYERS(ai->flow,ai->targetPos,6)>=3)||
               (m==390&&LAYERS(ai->flow,ai->targetPos,7)>=2)||
               (m==446&&LAYERS(ai->flow,ai->targetPos,8)))continue;
            merit=m==446?29:19;
        }else if(PARAM(m,26)>0&&PARAM(m,27)==7&&HP(a)*5<STAT(a,14)*3)merit=41;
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
typedef struct {u32 hit; int priority,accuracy;} Route;
static int exposure(P,P);
static __attribute__((noinline)) void plan(AI *ai,Route *ours,Route *theirs,u32 danger,Pattern *p,Seen *seen){
    u32 hp=HP(ai->target),life=HP(ai->self);
    u32 speed=STAT(ai->self,12),foeSpeed=STAT(ai->target,12);
    int slow=speed<=foeSpeed;
    // Budget one neutral hit per exposed turn without adding a fake move to memory.
    if(!slow&&!seen->moves[3]&&exposure(ai->target,ai->self)<3){
        u32 risk=STAT(ai->self,14)/2;
        if(risk>danger)danger=risk;
    }
    History *h=lane(ai->selfPos,ai->targetPos);
    u16 reply=h->confidence>=14?h->forecast:LAST(ai->target);
    int setup=offensive(ai->target);
    // STAT already includes the current speed modifiers.
    u32 needed=hp;
    if(reply&&!PARAM(reply,2)&&PARAM(reply,26)>0){
        u32 max=STAT(ai->target,14);
        needed+=max/2;
        if(slow&&needed>max)needed=max;
    }
    // A seen switch has no safe bench damage call. Estimate both hits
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
    for(int i=0;i<4;i++){
        if(!ours[i].hit)continue;
        Route first=ours[i];
        if(first.hit>=hp||ai->score[i]<85)continue;
        int best=0,cover=0;
        for(int j=0;j<4;j++){
            if(!ours[j].hit)continue;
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
            for(int k=0;k<4;k++)
                if(theirs[k].priority+slow>end.priority&&theirs[k].hit>before)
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
    if(t>=18||(s<18&&MATCH(s,pair)>MATCH(t,pair)))t=s;
    // After two distinct moves including an attack, favour observed coverage.
    u32 id=ID(source);
    if(id<12&&SEEN[id].moves[1]&&SEEN[id].types){
        Seen *known=&SEEN[id];
        t=18;
        for(int k=0;k<18;k++)if((known->types>>k)&1)
            if(t>=18||MATCH(k,pair)>MATCH(t,pair))t=k;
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
static int powderTarget(P b){
    u8 t,s;
    F(0x21bafa8,void,P,u8*,u8*)(b,&t,&s);
    return t!=11&&s!=11;
}
static __attribute__((noinline)) int tempo(AI *ai,Route *ours,u32 danger,int priorityRisk){
    P a=ai->self,b=ai->target;
    int fast=STAT(a,12)>STAT(b,12),risk=exposure(b,a);
    int advantage=typeEdge(a,b),off=stage(b,0xfc),sp=stage(b,0xfe);
    if(sp>off)off=sp;
    u32 hp=HP(b),life=HP(a),max=STAT(a,14);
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
           ((m==86&&!fast)||(fast&&(m==95||((m==79||m==147)&&powderTarget(b))))||
            (life*2<max&&PARAM(m,26)>0&&PARAM(m,27)==7)||
            // A fast lead can punish later switches if direct damage is low.
            ((m==115||m==113||m==564||(m==446&&fast&&!LAYERS(ai->flow,ai->targetPos,8)))&&
             F(0x21abc78,u16,P)(ai->flow)<(m==446?2:7))))utility=i;
        u32 hit=ours[i].hit;
        if(!hit)continue;
        if(hit>highest){highest=hit;category=PARAM(m,2);}
        u32 merit=hit*ours[i].accuracy;
        // Do not settle for chip solely on a type-based threat estimate.
        int lastChance=!fast&&threatened&&(risk>=4||danger*6>=life*5||hit*3>=hp);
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
       highest<hp&&life*100>=max*60&&
       (highest*3<hp*2||advantage)&&risk<=3&&
       (danger*2<life||(fast&&!priorityRisk&&danger*3<life*2))&&
       !guardMove(LAST(b))){
        ai->score[boost]+=550;return 1;
    }
    // Never trade a secure finish for projected damage without a speed threat.
    if(fast&&!priorityRisk&&life*100>max*35&&off<=6&&highest>=hp){
        for(int i=0;i<4;i++)
            if(ours[i].hit>=hp&&!ours[i].priority&&ours[i].accuracy==100&&ai->score[i]>370)
                ai->score[i]+=30;
    }
    if(utility>=0&&!threatened&&off<=6&&highest*2<hp)ai->score[utility]+=65;
    if(highest<hp)ai->score[target]+=35;
    else if(!fast&&threatened&&ours[target].priority)ai->score[target]+=430;
    return 0;
}
// Single-turn finishes and ordinary charge moves have different timing.
// Power Herb skips the first turn except for Sky Drop. Weather is unknown
// to this selector, so solar attacks are conservatively scored as delayed.
static __attribute__((noinline)) int needsCharge(u16 m,P a){
    switch(m){
    case 507:return 1;
    case 13:case 19:case 76:case 91:case 130:case 143:case 291:
    case 340:case 467:case 553:case 554:case 566:case 669:
        return F(0x21bb340,u16,P)(a)!=271;
    default:return 0;
    }
}
static __attribute__((noinline)) int effectiveMove(P a,P b,u16 move,History *h){
    if(entryOnly(move))return h->entered;
    return move!=485||sharesType(a,b);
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
    u32 speedA=STAT(a,12),speedB=STAT(b,12);
    u32 own=STAT(a,17);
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
        if(!PARAM(m,2)||entryOnly(m)||(m==485&&!sharesType(a,b)))continue;
        if((signed char)PARAM(m,6)>0)priorityRisk=1;
        u32 incoming=damage(ai->flow,b,a,m);
        theirs[k].hit=incoming;
        theirs[k].priority=(signed char)PARAM(m,6);
        if(incoming>danger)danger=incoming;
        if(incoming>=HP(a))lethal=1;
        if(incoming*6>=HP(a)*5&&theirs[k].priority>urgentTier)
            urgentTier=theirs[k].priority;
    }
    int bestSlot=-1;
    u32 pressure=0,quick=0,strong=0;
    u16 last=LAST(a);
    for(u32 i=0;i<4;i++){
        if(ai->initial[i]<=0||ai->score[i]<=0)continue;
        u16 move=MOVE(a,i);
        if(!move||!PP(a,i))continue;
        History *style=lane(ai->selfPos,ai->targetPos);
        if(pattern&&style->retreat>=4&&style->retreat>style->commit){
            if(move==191||move==390||move==446||move==564){
                int full=(move==191&&LAYERS(ai->flow,ai->targetPos,6)>=3)||
                    (move==390&&LAYERS(ai->flow,ai->targetPos,7)>=2)||
                    (move==446&&LAYERS(ai->flow,ai->targetPos,8));
                if(full)ai->score[i]=1;
                else if(move!=last&&ai->score[i]>=98)ai->score[i]+=11;
            }
            if(move==369||move==521||move==812)ai->score[i]+=4;
        }
        if(!PARAM(move,2)){
            // Protect, Detect and King's Shield can buy a Speed Boost turn.
            if(move==182||move==197||move==588){
                if(move==last)ai->score[i]=1;
                else if(own==3&&speedA<=speedB)ai->score[i]+=12;
            }else if(PARAM(move,26)>0&&PARAM(move,27)==7){
                if(HP(a)*4>=STAT(a,14)*3)ai->score[i]=1;
                else if(!lethal&&HP(a)*2<STAT(a,14))ai->score[i]+=9;
            }else if(lethal&&PARAM(move,27)==7&&ai->score[i]>12)ai->score[i]-=12;
            if(move==last || (last&&!PARAM(last,2))){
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
        if(!effectiveMove(a,b,move,style)){
            ai->score[i]=0;continue;
        }
        if(move==264){
            int danger=LAST(b)&&PARAM(LAST(b),2);
            if(pattern&&style->forecast&&style->confidence>=14)
                danger=PARAM(style->forecast,2);
            if(other&&LAST(other)&&PARAM(LAST(other),2))danger=1;
            if(danger||last==264||!seen->moves[0]){
                ai->score[i]=1;continue;
            }
        }
        u32 hit=damage(ai->flow,a,b,move);
        // A Choice lock on an entry-only move forces an immediate exit.
        if(!ai->style&&(entryOnly(move))&&hit<hp){
            u32 item=F(0x21bb340,u16,P)(a);
            if(item==220||item==287||item==297){ai->score[i]=1;continue;}
        }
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
        int acc=PARAM(move,4);
        if(!acc||acc>100)acc=100;
        int priority=(signed char)PARAM(move,6);
        // Separate immediate damage from a reliable two-turn route.
        // Pivots, recoil and high-power attacks can win the first exchange.
        int charge=needsCharge(move,a);
        int immediate=priority>=0&&move!=389&&!charge;
        if(immediate&&PARAM(move,3)>1&&PARAM(move,3)<=110&&
           move!=252&&move!=369&&move!=521&&move!=812&&move!=264&&
           move!=38&&move!=528&&move!=344&&move!=36&&move!=457&&move!=452){
            if(priority>0)quick|=PARAM(move,2);
            if(hit*10>=STAT(b,14)*6)strong=1;
            ours[i].hit=hit;ours[i].priority=priority;ours[i].accuracy=acc;
        }
        if(hit>=hp){
            if(ai->score[i]<70)continue; // Expert rejected a conditional move
            // A two-turn attack is not a guaranteed immediate finish.
            if(!ai->style&&charge){ai->score[i]+=16;continue;}
            if(!ai->style&&immediate&&acc==100&&ours[i].hit&&priority==0)ai->score[i]+=6;
            int urgent=priorityRisk||speedA<=speedB;
            ai->score[i]+=300+acc+(priority>0?(urgent?24:3):priority<0?-40:0);
            // A more accurate KO is worthless if it never gets to move.
            if(!ai->style&&urgentTier!=-8&&
               (priority>urgentTier||(priority==urgentTier&&speedA>speedB)))
                ai->score[i]+=65;
        }else{
            int reward=hit*2>=hp?7:hit*3>=hp?4:1;
            // Fake Out buys chip on entry. Retain the native veto and known flinch immunities.
            if(!ai->style&&move==252&&ai->score[i]>=95&&seen->ability!=39&&seen->ability!=19)reward+=108;
            if(lethal&&priority>0&&speedA<=speedB)reward+=3;
            // A real priority hit can be the last chance to deal damage.
            if(!ai->style&&priority>0&&move!=389&&ai->score[i]>=85&&
               urgentTier>=0&&priority>urgentTier&&speedA<=speedB)
                reward+=lethal?45:7;
            if(!ai->style&&immediate&&PARAM(move,3)>1&&ai->score[i]>=85){
                // Prefer consistent damage across moves in the same KO band.
                u32 value=hit*acc;
                if(value>pressure){pressure=value;bestSlot=i;}
                if(hit*100>=hp*86)reward+=25;
            }
            ai->score[i]+=reward-(acc<80?3:0);
            if(ai->score[i]<1)ai->score[i]=1;
        }
    }
    if(bestSlot>=0){
        // Only compensate for the missing two-turn bonus if the hit is substantial.
        ai->score[bestSlot]+=(ours[bestSlot].hit||pressure<hp*35)?5:58;
        for(int i=0;i<4;i++)if(ours[i].hit&&ours[i].priority&&ours[i].hit<hp&&
            ours[i].hit*ours[i].accuracy*2<pressure&&!lethal&&ai->score[i]>24)
            ai->score[i]-=20;
    }
    // Keep an immediate KO unless a legal faster action can pre-empt
    // an observed lethal threat. Never discard all our damaging moves.
    if(!ai->style&&quick&&speedA<speedB&&urgentTier<=0&&
       (lethal||stage(b,0xfc)>=8||stage(b,0xfe)>=8)){
        for(int i=0;i<4;i++)if(ours[i].hit&&ours[i].priority>0&&ai->score[i]>85)
            ai->score[i]+=430;
    }
    if(pattern&&!ai->style)plan(ai,ours,theirs,danger,pattern,seen);
    if(!ai->style&&boosted(b)){
        for(int i=0;i<4;i++)if(ai->initial[i]>0&&ai->score[i]>=85&&PP(a,i)){
            u16 m=MOVE(a,i);
            if(m==114||m==46||m==18||m==499||m==244)
                ai->score[i]+=80;
        }
    }
    if(!ai->style&&pressureType(b,a)<18){
        if(tempo(ai,ours,danger,priorityRisk))return;
        strong=1;
    }
    breakCycle(ai,pattern);
    if(pattern&&ai->style==0&&!boosted(b)&&!pattern->calledBluff&&exploit(ai,lane(ai->selfPos,ai->targetPos),danger,strong&&(!danger||danger*3>=HP(a))?0:quick))return;
    History *reads=lane(ai->selfPos,ai->targetPos);
    if(!ai->style&&(reads->caution&(1u<<reads->age))){
        if(pattern)pattern->calledBluff=0;
        return;
    }
    predict(ai,pattern);
}
// Estimate entry damage before comparing a bench slot with the active mon.
// Rock effectiveness ranges from 1 (quarter) through 5 (quadruple).
static __attribute__((noinline)) u32 entryCost(P flow,u32 pos,P mon,u32 ability){
    u32 item=F(0x21bb340,u16,P)(mon);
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
    return m==45||m==204||m==297||m==608||m==555||m==568;
}
// Only attacks with PP and no known immunity count towards coverage.
static __attribute__((noinline)) int benchPressure(P c,P b,Seen *seen){
    int pressure=0;
    for(int j=0;j<4;j++){
        u16 m=MOVE(c,j);
        if(!m||!PP(c,j)||PARAM(m,3)<2)continue;
        u32 mt=PARAM(m,0);
        if(mt>=18||immune(mt,seen->ability))continue;
        int e=EFFECT(mt,b);
        int power=PARAM(m,3);
        int merit=e>=4?(power>=70?9:5):e==3?2:0;
        // Prefer coverage against the less boosted defence.
        int def=stage(b,0xfd),spdef=stage(b,0xff);
        if(merit&&((spdef>def&&spdef>6&&PARAM(m,2)==1)||
                   (def>spdef&&def>6&&PARAM(m,2)==2)))merit+=10;
        if(merit>pressure)pressure=merit;
    }
    return pressure;
}
// Boundless v1.0.1 has 920 move records, including the empty record 0.
// An unknown slot can carry any move in that table, regardless of species.
static __attribute__((noinline)) u16 priorityThreat(P flow,P a,P b,Seen *seen,int finishTier){
    int faster=STAT(a,12)>STAT(b,12);
    for(int i=0;i<4;i++){
        u16 move=seen->moves[i];
        if(!move||entryOnly(move)||!PARAM(move,2))continue;
        int tier=(signed char)PARAM(move,6);
        if(tier>0&&(tier>finishTier||(tier==finishTier&&!faster))&&
           damage(flow,b,a,move)*6>=HP(a)*5)return move;
    }
    int physical=stage(b,0xfc)>=8,special=stage(b,0xfe)>=8;
    if((!physical&&!special)||seen->moves[3])return 0;
    u16 threat=0;
    u32 worst=HP(a)*5;
    for(u16 move=1;move<920;move++){
        int tier=(signed char)PARAM(move,6);
        if(tier<=0||tier<finishTier||(tier==finishTier&&faster))continue;
        int kind=PARAM(move,2);
        if((kind==1?!physical:kind!=2||!special)||PARAM(move,3)<2)continue;
        if((entryOnly(move))&&LAST(b))continue; // First turn only.
        if(EFFECT(PARAM(move,0),a)<=3)continue;
        u32 hit=damage(flow,b,a,move)*6;
        if(hit>=worst){worst=hit;threat=move;}
    }
    return threat;
}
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
    u32 best=0;
    Seen *seen=observe(b);
    int coverage=0,matchup=0,category=0;
    History *h=lane(self,target);
    if(style<=1)learn(h,flow,a,b,turn,target,style==1,seen);
    int finishTier=0;
    u32 fin=0;
    for(u32 i=0;i<4;i++){
        u16 move=MOVE(a,i);
        if(!effectiveMove(a,b,move,h))continue;
        if(usable[i]&&move&&PARAM(move,2)&&(style||!needsCharge(move,a))){
            u32 hit=damage(flow,a,b,move);
            u32 mt=PARAM(move,0);
            if(hit&&(mt>=18||(EFFECT(mt,b)>=3&&!immune(mt,seen->ability))))coverage=1;

            if(mt<18&&EFFECT(mt,b)!=3)matchup=1;
            int tier=(signed char)PARAM(move,6);
            if(tier>0&&hit>fin)fin=hit;
            if(tier>finishTier&&hit>=HP(b)&&move!=389&&move!=252)finishTier=tier;
            if(hit>best){best=hit;category=PARAM(move,2);}
        }
    }
    u16 urgent=!style?priorityThreat(flow,a,b,seen,finishTier):0;
    int drop=stage(a,category==2?0xfe:0xfc);
    // In singles, respond to the first offensive stage, including Calm Mind.
    u32 ourSpeed=STAT(a,12),theirSpeed=STAT(b,12);
    int setup=offensive(b)||(stage(b,0x100)>6&&ourSpeed<=theirSpeed)||
        (category==1?stage(b,0xfd)>6:category==2&&stage(b,0xff)>6);
    int reset=!style&&best*2<HP(b)&&
        (drop<=4||(drop==5&&lastDrop(b))||stage(a,0xfd)<=4||stage(a,0xff)<=4||
         stage(a,0x100)<=4||stage(a,0x101)<=4||setup);
    if(!urgent&&!reset&&!setup&&style==0&&best<HP(b)&&opening(h)&&HP(a)*2>STAT(a,14)){
        int safe=1;
        for(int k=0;k<4&&seen->moves[k];k++){
            u16 m=seen->moves[k];
            if(PARAM(m,2)){
                u32 hit=damage(flow,b,a,m);
                if(hit*12>=HP(a)*5||(opening(h)==1&&hit*5>HP(a)))safe=0;
            }
        }
        int attacks=0;
        for(int i=0;i<4;i++){
            u16 m=MOVE(a,i);
            if(usable[i]&&m&&PP(a,i)&&PARAM(m,3)>1)attacks|=PARAM(m,2);
        }
        if(safe&&!offensive(a))for(int i=0;i<4;i++){
            u16 m=MOVE(a,i);
            if(usable[i]&&m&&PP(a,i)&&(boostClass(m)&attacks))return 0;
        }
    }
    u16 expected=style<=1?h->forecast:0;
    int window=expected&&h->confidence>=14&&!PARAM(expected,2)&&
        (guardMove(expected)||PARAM(expected,27)==7);
    Seen *second=0;
    if(style==1){
        P other=F(0x219d188,P,P,u8)(client[1],target^2);
        if(other&&HP(other)){
            second=observe(other);
            History *partner=lane(self,target^2);
            learn(partner,flow,a,other,turn,target^2,1,second);
            if(!partner->forecast||PARAM(partner->forecast,2))window=0;
            for(u32 i=0;i<4;i++){
                u16 m=MOVE(a,i);
                if(usable[i]&&m&&PARAM(m,2)&&damage(flow,a,other,m)>=HP(other))return 0;
            }
        }
    }
    u16 threat=LAST(b);
    if(!window&&expected&&PARAM(expected,2)&&h->confidence>=14)threat=expected;
    int counter=!style&&h->pivot;
    if(counter){
        window=0;
        for(int i=0;i<4&&seen->moves[i];i++){
            u16 m=seen->moves[i];
            u32 t=PARAM(m,0);
            if(t<18&&PARAM(m,2)&&EFFECT(t,a)>3)threat=m;
        }
    }
    // A nominal KO is not secure when the opponent can act first.
    int slower=ourSpeed<theirSpeed,faster=ourSpeed>theirSpeed;
    int weak=!style&&typeEdge(b,a);
    int stalled=!style&&(pressureType(b,a)<18?
        (weak||(!faster&&best<HP(b))||best*2<HP(b)):
        (matchup&&best*10<STAT(b,14)*(faster?4:6)));
    if(urgent){threat=urgent;window=0;}
    int wall=urgent||reset||(!coverage&&best*2<HP(b))||stalled;
    // Do not give up a safe two-hit finish to absorb neutral damage.
    if(!urgent&&!style&&!reset&&!setup&&!weak&&best*2>=HP(b)&&
       (!threat||PARAM(threat,0)>=18||EFFECT(PARAM(threat,0),a)<=3))return 0;
    if(!urgent&&!window&&best>=HP(b)&&(!stalled||!slower||fin>=HP(b)))return 0;
    if(!window&&(!threat||!PARAM(threat,2))){
        if(!wall)return 0;
        threat=0;
        for(int k=0;k<4&&seen->moves[k];k++)
            if(PARAM(seen->moves[k],2)){threat=seen->moves[k];break;}
    }
    if(window&&!guardMove(expected)&&best*2>=HP(b))return 0;
    u32 type=!threat&&!style?pressureType(b,a):!threat?18:threat!=LAST(b)?PARAM(threat,0):F(0x21bbfb0,u8,P)(b);
    if(type>=18&&!window&&!wall)return 0;
    u32 risk=type<18?EFFECT(type,a):3;
    int pivot=!urgent&&!style&&!window&&type<18&&!reset;
    if(!window&&!wall&&(risk<3||(risk==3&&best*3>=HP(b))))return 0;
    if(window&&F(0x21b5880,int,P,P,P,u32)(client,a,b,4)&&ourSpeed>theirSpeed)return 0;
    u8 slots[6];
    u32 n=F(0x21b5bec,u32,P,u8 *)(client,slots),high=0;
    if(n>6)return 0;
    for(u32 i=0;i<n;i++){
        u32 j=slots[i];
        if(F(0x21b4dc4,int,P,u32)(client,j))continue;
        P c=F(0x219d4f4,P,P,u32)(client[0x120/4],j);
        if(!c||!HP(c))continue;
        u32 own=STAT(c,17);
        u32 eff=type>=18?3:immune(type,own)?0:EFFECT(type,c);
        int fast=STAT(c,12)>theirSpeed;
        if(pivot){
            if(risk<3||stage(a,0xfc)>6||stage(a,0xfe)>6)continue;
            if(risk==3&&!weak&&eff>0&&!fast)continue;
            if(eff>=3&&!(weak&&slower&&best>=HP(b)&&fast))continue;
        }
        if(eff>=(wall||window?4:3))continue;
        int exposedType=!style&&typeEdge(b,c);
        if(reset&&setup&&!fast&&eff>=3&&(style||exposedType))continue;
        u32 entry=entryCost(flow,self,c,own);
        if(HP(c)<=entry||(HP(c)-entry)*(window||stalled?2:4)<=STAT(c,14))continue;
        if(urgent&&eff>=3)continue;
        if(seen->lastOut==1+ID(c))continue;
        // Avoid undoing our own voluntary switch across different opponents.
        if(!style&&MEMORY->switched[index]==1+ID(c)&&
           (u16)(turn-MEMORY->switchedAt[index])<=2&&!urgent)continue;
        int exposed=0;
        for(u32 t=0;t<18;t++)if(((seen->types|(second?second->types:0))&(1u<<t))&&!immune(t,own)&&EFFECT(t,c)>3)exposed=1;
        if(exposed)continue;
        // Rank a fast resistance as a fallback if no counter can enter.

        int good=F(0x21b5880,int,P,P,P,u32)(client,c,b,4);
        if(pivot){
            int hit=benchPressure(c,b,seen);
            if(!good&&hit<2)continue;
            if(exposedType&&eff)continue;
            if(!fast&&eff&&!good)continue;
            int score=good*8+hit+fast*6+(eff==0?7:0);
            if((HP(c)-entry)*4>=STAT(c,14)*3)score+=3;
            if(score<((weak||risk>3)?8:16)||(eff==3&&!good))continue;
            if(score>high){*slot=j;high=score;}
            continue;
        }
        if(!style&&reset&&setup&&good&&!exposedType&&(!eff||eff<risk||fast)){
            int hit=benchPressure(c,b,seen);
            u32 rank=50+hit+fast*20+(eff<3?10:0);
            if(rank>high){high=rank;*slot=j;}
            continue;
        }
        if(!good&&(!stalled||eff>=3||!fast))continue;
        u32 score=good?(window?4:(3-eff)*4)+((HP(c)-entry)*2>=STAT(c,14))+
            fast*8+(entry==0?2:0)+(eff<3?15:0):1;
        if((HP(c)-entry)*4>=STAT(c,14)*3)score+=10;
        if(!style&&good)score+=benchPressure(c,b,seen);
        if(!style&&exposedType&&eff>=3)continue;
        if(!style&&HP(c)*3<STAT(c,14)&&!fast&&eff)continue;
        if(score>high){*slot=j;high=score;}
    }
    if(high){seen->lastOut=1+ID(a);MEMORY->switchedAt[index]=turn;MEMORY->switched[index]=1+ID(a);}
    return high!=0;
}
// The native replacement sorter has already filtered out unavailable slots.
// Reorder only its legal list, preserving original ties and the active lead.
ENTRY void replacements(P *client,u8 *slots,u32 n,P b){
    F(0x21b5c4c,void,P,u8*,u32,P)(client,slots,n,b);
    if(n<2||n>6||!b||ID(b)>=12||!challenge(F(0x219bed4,u32,P)(*client)))return;
    u32 style=F(0x219bd80,u32,P)(*client);
    u32 foeSpeed=STAT(b,12);
    if(style>1)return;
    Seen *seen=observe(b);
    if(!seen->types&&style)return;
    P flow=F(0x219e158,P,P)(*client);
    // Save a unique resistance to a different revealed opponent when
    // two replacements are otherwise close. Count only viable entries.
    u32 future=0,covered=0,shared=0,masks[6];
    int scores[6];
    if(!style){
        for(int k=0;k<12;k++)if(k!=ID(b))future|=SEEN[k].types;
        future&=~seen->types;
    }
    int best=-1000;u32 pick=0;
    for(u32 i=0;i<n;i++){
        scores[i]=-1000;
        masks[i]=0;
        P c=F(0x219d4f4,P,P,u32)(client[0x120/4],slots[i]);
        if(!c||!HP(c))continue;
        u32 own=STAT(c,17),cost=entryCost(flow,1,c,own);
        if(HP(c)<=cost)continue;
        int score=F(0x21b5880,int,P,P,P,u32)(client,c,b,4)?4:0;
        // Favour a fast replacement only when it also threatens damage.
        u32 speed=STAT(c,12);
        if(speed>foeSpeed)score+=score?68:30;
        if(typeEdge(c,b))score+=25;
        if(!style){
            // Look at our actual available coverage, not just STAB.
            int hit=benchPressure(c,b,seen);
            score+=hit;
            if(offensive(b)&&hit>=2&&speed>foeSpeed)score+=35;
        }
        int risk=exposure(b,c);
        if(risk>3)score-=32;
        if(risk<3)score+=45;
        // Keep the fastest closer if a slower reserve already wins the race.

        if(!seen->types)score-=(speed>128?128:speed)>>2;
        if((HP(c)-cost)*4>=STAT(c,14)*3)score+=12;
        if((HP(c)-cost)*4<STAT(c,14))score-=2;
        for(int t=0;t<18;t++)if(seen->types&(1u<<t)){
            u32 eff=immune(t,own)?0:EFFECT(t,c);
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
        int score=scores[i]-((masks[i]&~shared)?3:0);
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
