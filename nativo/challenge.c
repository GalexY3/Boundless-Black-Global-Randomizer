// ARM946E-S Thumb. TrainerAIContext and BattleClient offsets for Boundless.
typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;
typedef void *P;
#define F(x,t,...) ((t(*)(__VA_ARGS__))((x)|1))
#define STAT F(0x21bb1b4,u32,P,u32)
#define HP(m) STAT(m,13)
#define PARAM F(0x2021280,int,u16,u32)
#define MOVE F(0x21bacc0,u16,P,u32)
#define PP F(0x21bad84,u16,P,u32)
#define LAST F(0x21bbfa8,u16,P)
#define ID F(0x21bac40,u8,P)
#define EFFECT(t,m) F(0x21bd1b0,u32,u32,u32)(t,F(0x21baffc,u32,P)(m))
#define ENTRY __attribute__((used,noinline))
typedef struct {
    u32 current;
    int score[4],initial[4];
    u8 pad[0x94-0x24],selfPos,targetPos,pad2[2];
    u32 style,type;
    u8 pad3[0x14];
    P flow,party,self,target;
} AI;
_Static_assert(__builtin_offsetof(AI,self)==0xbc,"AI layout");

static __attribute__((noinline)) int challenge(u32 type){
    if(type!=1&&type!=2)return 0;
    P *game=*(P *volatile *)0x022071dc;
    if(!game||!*game)return 0;
    P keys=F(0x20104a4,P,P)(*game);
    return keys&&F(0x2010528,u32,P)(keys)==2;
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
typedef struct {u16 moves[4];u32 types;u16 species,ability;u8 lastOut,form;} Seen;
static __attribute__((noinline)) Seen *observe(P b){
    u32 id=ID(b);
    Seen *s=&((Seen *)0x02183c00)[id<24?id:24];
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
    u16 pair,turn,ability;
    u8 incoming,type,count,stall;
} Pattern;
typedef struct {Pattern mon[24];u16 turn;u8 actor,foe,predicted;u16 previousPair,log[4],lastSwitch;u8 switched;} History;
#define HISTORY ((History *)0x02183e00)
#define MATCH(t,pair) F(0x21bd1b0,u32,u32,u32)(t,pair)
static __attribute__((noinline)) Pattern *learn(AI *ai,Seen *seen){
    History *h=HISTORY;
    u16 turn=F(0x21abc78,u16,P)(ai->flow);
    u32 actor=ID(ai->self)+1,foe=ID(ai->target)+1;
    if(!foe||foe>24||ai->style!=0)return 0;
    Pattern *p=&h->mon[foe-1];
    if(h->actor&&h->turn==turn)return p;
    if(h->actor==actor&&(u16)(turn-h->turn)==1){
        Pattern *old=&h->mon[h->foe-1];
        u16 move=LAST(ai->self);
        u32 type=F(0x21bbfb0,u8,P)(ai->self);
        if(h->foe!=foe&&move&&PARAM(move,2)&&type<18){
            u16 pair=F(0x21baffc,u16,P)(ai->target);
            if(old->incoming==foe&&h->predicted){
                old->turn=turn;
            }else if((MATCH(type,pair)<3&&MATCH(type,pair)<MATCH(type,h->previousPair))||immune(type,seen->ability)){
                if(old->incoming!=foe||old->type!=type||(u16)(turn-old->turn)>8)old->count=0;
                old->incoming=foe;old->type=type;old->turn=turn;
                if(old->count<3)old->count++;
            }else if(old->count)old->count--;
            if(old->incoming==foe){old->pair=pair;old->ability=seen->ability;}
        }else if(h->foe==foe){
            if(old->count)old->count--;
            u16 used=LAST(ai->target);
            for(int i=0;i<3;i++)h->log[i]=h->log[i+1];
            h->log[3]=used;
            if(used&&!PARAM(used,2)){
                if(p->stall<3)p->stall++;
            }else p->stall=0;
        }
    }
    if(h->foe!=foe||h->actor!=actor||(u16)(turn-h->turn)!=1){
        p->stall=0;
        for(int i=0;i<4;i++)h->log[i]=0;
    }
    if((u16)(turn-p->turn)>8)p->count=0;
    h->previousPair=F(0x21baffc,u16,P)(ai->target);
    h->turn=turn;h->foe=foe;h->actor=actor;h->predicted=0;
    return p;
}
// A,B,A,B indicates a likely A next. Only use moves the user actually showed.
static __attribute__((noinline)) void breakCycle(AI *ai,Pattern *p){
    if(!p)return;
    u16 *log=HISTORY->log;
    u16 next=log[0]&&log[1]&&log[0]==log[2]&&log[1]==log[3]?log[0]:0;
    if(p->stall<2&&(!next||PARAM(next,2)))return;
    int guard=next==182||next==197||next==588||next==596||next==661;
    int best=-1,score=0;
    for(int i=0;i<4;i++){
        if(ai->initial[i]<=0||ai->score[i]<=1)continue;
        u16 m=MOVE(ai->self,i);
        if(!m||!PP(ai->self,i))continue;
        // Sucker Punch and damage counters fail on passive turns.
        if(m==389||m==68||m==243||m==368){ai->score[i]=1;continue;}
        if(ai->score[i]>score)score=ai->score[i];
        if(ai->score[i]<88||m==LAST(ai->self))continue;
        if(guard){
            if(m==364){best=i;continue;} // Feint
            if(m==14||m==347||m==349||m==417||m==483||m==504)best=i;
        }else if(m==269||m==227)ai->score[i]+=20; // Taunt or Encore
    }
    if(guard&&best>=0&&(*(u32 *)((u8 *)ai+0xcc)&3)!=3)ai->score[best]=score+16;
}
static __attribute__((noinline)) void predict(AI *ai,Pattern *p){
    if(!p||p->count<2)return;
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
        int merit=(eff-2)*power*(accuracy?accuracy:100);
        if(merit>value){value=merit;choice=i;}
    }
    if(top<0||choice<0||choice==top||PARAM(MOVE(ai->self,top),0)!=p->type)return;
    // The native selector breaks ties. Occasionally keep the direct line.
    if(p->count==3&&(*(u32 *)((u8 *)ai+0xcc)&3)==3)return;
    ai->score[choice]=best+12;
    HISTORY->predicted=1;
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
    Pattern *pattern=learn(ai,seen);
    u32 own=STAT(a,17);
    int bypass=own==104||own==163||own==164;
    P ally=0,other=0;
    if(ai->style==1){
        ally=F(0x21819fc,P,P,u8)(ai,ai->selfPos^2);
        other=F(0x21819fc,P,P,u8)(ai,ai->targetPos^2);
        if(ally&&!HP(ally))ally=0;
        if(other&&!HP(other))other=0;
    }
    int priorityRisk=0,lethal=0;
    for(int k=0;k<4&&seen->moves[k];k++){
        u16 m=seen->moves[k];
        if(!PARAM(m,2))continue;
        if((signed char)PARAM(m,6)>0)priorityRisk=1;
        if(damage(ai->flow,b,a,m)>=HP(a))lethal=1;
    }
    u16 last=LAST(a);
    for(u32 i=0;i<4;i++){
        if(ai->initial[i]<=0||ai->score[i]<=0)continue;
        u16 move=MOVE(a,i);
        if(!move||!PP(a,i))continue;
        if(!PARAM(move,2)){
            // Protect, Detect and King's Shield can buy a Speed Boost turn.
            if(move==182||move==197||move==588){
                if(move==last)ai->score[i]=1;
                else if(own==3&&STAT(a,12)<=STAT(b,12))ai->score[i]+=12;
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
        u32 hit=damage(ai->flow,a,b,move);
        if(!hit){
            if(!bypass&&immune(PARAM(move,0),seen->ability))ai->score[i]=1;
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
        if(hit>=hp){
            if(ai->score[i]<70)continue; // Expert rejected a conditional move
            int urgent=priorityRisk||STAT(a,12)<=STAT(b,12);
            ai->score[i]+=300+acc+(priority>0?(urgent?24:3):priority<0?-40:0);
        }else{
            int reward=hit*2>=hp?7:hit*3>=hp?4:1;
            if(lethal&&priority>0)reward+=6;
            ai->score[i]+=reward-(acc<80?3:0);
            if(ai->score[i]<1)ai->score[i]=1;
        }
    }
    breakCycle(ai,pattern);
    predict(ai,pattern);
}
ENTRY int switchChoice(P *client,P a,P b,u8 *slot){
    if(ID(a)<12||!challenge(F(0x219bed4,u32,P)(*client)))
        return F(0x21b5514,int,P,P,P,u8 *)(client,a,b,slot);
    // Native trap, emergency and lock checks precede this discretionary switch.
    P flow=F(0x219e158,P,P)(*client);
    u16 turn=F(0x21abc78,u16,P)(flow);
    if(HISTORY->switched&&(u16)(turn-HISTORY->lastSwitch)<=1)return 0;
    u8 usable[4];
    F(0x21b4a24,u8,P,P,u8 *)(client,a,usable);
    u32 best=0;
    for(u32 i=0;i<4;i++){
        u16 move=MOVE(a,i);
        if(usable[i]&&move&&PARAM(move,2)){
            u32 hit=damage(flow,a,b,move);
            if(hit>best)best=hit;
        }
    }
    Seen *seen=observe(b);
    u16 threat=LAST(b);
    if(best>=HP(b)||!threat||!PARAM(threat,2))return 0;
    u32 type=F(0x21bbfb0,u8,P)(b);
    if(type>=18)return 0;
    u32 risk=EFFECT(type,a);
    if(risk<3||(risk==3&&best*3>=HP(b)))return 0;
    u8 slots[6];
    u32 n=F(0x21b5bec,u32,P,u8 *)(client,slots),high=0;
    for(u32 i=0;i<n;i++){
        u32 j=slots[i];
        if(F(0x21b4dc4,int,P,u32)(client,j))continue;
        P c=F(0x219d4f4,P,P,u32)(client[0x120/4],j);
        u32 own=STAT(c,17);
        u32 eff=immune(type,own)?0:EFFECT(type,c);
        if(eff>=3||HP(c)*4<=STAT(c,14))continue;
        if(seen->lastOut==1+ID(c))continue;
        int exposed=0;
        for(u32 t=0;t<18;t++)if((seen->types&(1u<<t))&&!immune(t,own)&&EFFECT(t,c)>3)exposed=1;
        if(exposed)continue;
        if(!F(0x21b5880,int,P,P,P,u32)(client,c,b,4))continue;
        u32 score=(3-eff)*4+(HP(c)*2>=STAT(c,14)?2:0)+(STAT(c,12)>STAT(b,12));
        if(score>high){*slot=j;high=score;}
    }
    if(high){seen->lastOut=1+ID(a);HISTORY->lastSwitch=turn;HISTORY->switched=1;}
    return high!=0;
}
__attribute__((naked,used)) void setupHook(void){
    __asm__ volatile("push {r2,r3,r5,lr}\nmovs r0,r4\nldr r1,[r4,#64]\nbl expertFlags\nstr r0,[r4,#64]\nmovs r1,#4\npop {r2,r3,r5,pc}");
}
__attribute__((naked,used)) void scoreHook(void){
    __asm__ volatile("push {r2,r3,r4,lr}\nmovs r0,r5\nbl rankMoves\nldr r0,[r5,#4]\nmovs r1,#0\npop {r2,r3,r4,pc}");
}
