// zig cc -O2 nativo/test-six.c -o local/six.exe
// Run local/six.exe 10000 310000 for 160,000 paired synthetic singles.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define SIX_TEST
#include "challenge.c"
static u32 state;
static u32 rnd(void){state^=state<<13;state^=state>>17;return state^=state<<5;}
static void init(void){
    // Normal, Fighting, Flying, Poison, Ground, Rock, Bug, Ghost, Steel,
    // Fire, Water, Grass, Electric, Psychic, Ice, Dragon, Dark, Fairy.
    const char *table[][3]={
      {"","58","7"},{"058eg","236dh","7"},{"16b","58c",""},
      {"bh","3457","8"},{"3589c","6b","2"},{"269e","148",""},
      {"bdg","123789h",""},{"7d","g","0"},{"5eh","89ac",""},
      {"68be","59af",""},{"459","abf",""},{"45a","23689bf",""},
      {"2a","bcf","4"},{"13","8d","g"},{"24bf","89ae",""},
      {"f","8","h"},{"7d","1gh",""},{"1fg","389",""}};
    // Give synthetic moves private IDs outside Boundless's 1..919.
    // 270 and 283 were colliding with Helping Hand and Endeavor.
    for(int t=0;t<18;t++){
        for(int j=0;j<18;j++)chart[t][j]=3;
        for(int k=0;k<3;k++)for(const char *p=table[t][k];*p;p++)
            chart[t][*p>='a'?*p-'a'+10:*p-'0']=k==0?4:k==1?2:0;
        types[960+t]=types[980+t]=t;
    }
}
static int quality(Mon *x){return peak(x,us,0)-peak(us,x,1)+x->hp/4+10*(x->v>us->v);}
static Mon *reserve(void){
    Mon *best=NULL;
    for(Mon *p=team;p<team+6;p++)if(p!=them&&p->hp&&(!best||quality(p)>quality(best)))best=p;
    return best;
}
// The mixed opponent knows its own team. Against an unseen attack it
// estimates STAB from public typing instead of inspecting the enemy set.
static int mixed,used[7],changes;
static int forecastHit(Mon *x){
    int e=chart[us->t][x->t];
    int risk=e?44*(1+us->stage)*(1<<e)/8*2/(2+us->drop):0;
    for(int j=0;j<3;j++)if(us->seen[j]){
        int d=dmg(us,x,us->m[j]);if(d>risk)risk=d;
    }
    return risk;
}
static int value(Mon *x){
    return peak(x,us,0)-forecastHit(x)+x->hp/4+16*(x->v>us->v);
}
static Mon *counter(void){
    Mon *best=NULL;
    for(Mon *p=team;p<team+6;p++)if(p!=them&&p->hp&&(!best||value(p)>value(best)))best=p;
    return best;
}
static int chooseMode(int seed,int bluff,int recent,int risk,int hit,Mon *sub){
    // Commit before switchChoice. React to previous pivots, chip and setup.
    int patience=seed%19;
    if(dmg(them,us,98)>=us->hp||(hit>=us->hp&&them->v>us->v))return 0;
    if(sub&&value(sub)>value(them)+10+patience&&forecastHit(sub)<sub->hp&&
       risk>=them->hp/2&&bluff>10)return 1;
    if(recent&&bluff<55+patience)return 4;
    if(them->m[3]==45&&!us->drop&&(us->stage||risk*2>=them->hp)&&hit<us->hp)return 5;
    if(them->m[3]==14&&!them->stage&&risk*2<them->hp&&hit<us->hp)return 3;
    if(them->stage||them->hp<=45||risk>=them->hp)return 6;
    return 2;
}
static void leave(Mon *x){x->last=x->stage=x->drop=0;}
static int play(int seed,int mirror,int policy,int *s){
    mixed=policy==7;int lastMode=-1,lastPivot=-10;
    memset(team,0,sizeof team);memset(roster,0,sizeof roster);memset(&memory,0,sizeof memory);
    state=seed;
    for(int i=0;i<12;i++){
        int id=(i%6)+12*((i/6)^mirror);
        Mon *x=team+id;x->id=id;x->hp=100;x->t=rnd()%18;x->v=50+rnd()%65;
        u32 order=(u32)seed*1664525u+(u32)i*1013904223u;
        x->m[0]=960+(simRemix?(order>>12)%18:(u32)x->t);x->m[1]=980+(x->t+1+rnd()%17)%18;x->m[2]=98;x->m[3]=((policy==5||(mixed&&(id+seed)%3==0))&&id<6)?45:14;
        x->power[0]=34+rnd()%21;x->power[1]=23+rnd()%16;x->power[2]=13+rnd()%14;
    }
    us=team+12;them=team;
    int swapped=-5;Mon *prior=NULL;
    for(turn=1;turn<=100;turn++){
        s[3]++;roll=rnd();int bluff=rnd()%100,flip=rnd()%2;
        int rolls[2]={100+rnd()%18,100+rnd()%18};
        Mon *sub=mixed?counter():reserve();
        int k=0;
        for(int j=1;j<3;j++)if(dmg(them,us,them->m[j])>dmg(them,us,them->m[k]))k=j;
        int quick=dmg(them,us,98),hit=peak(them,us,0),risk=(mixed||simRemix)?forecastHit(them):peak(us,them,1);
        int style=mixed?chooseMode(seed,bluff,prior&&prior->hp&&prior!=us&&(int)turn-lastPivot<=4,risk,hit,sub):policy;
        if(mixed){used[style]++;changes+=lastMode>=0&&lastMode!=style;lastMode=style;}
        int safe=quick>=us->hp||(hit>=us->hp&&them->v>us->v);
        if(quick>=us->hp)k=2;
        else if(mixed&&style==1&&turn-swapped>=2)k=-1;
        else if(mixed&&style==4){
            for(int j=0;j<3;j++)if(dmg(them,prior,them->m[j])+dmg(them,us,them->m[j])/2>
                dmg(them,prior,them->m[k])+dmg(them,us,them->m[k])/2)k=j;
        }
        else if(!mixed&&!safe&&style&&sub&&(int)turn-swapped>=2&&quality(sub)>quality(them)+(style==1?35:12)
              &&peak(us,sub,1)<sub->hp&&bluff>12)k=-1;
        else if(!safe&&style==5&&us->drop<2&&risk<them->hp)k=3;
        else if((!mixed||them->m[3]==14)&&!safe&&style>=2&&style!=5&&them->stage<2&&hit<us->hp&&risk*(style==3?2:3)<them->hp)k=3;
        else if(!safe&&style==4&&prior&&prior!=us&&prior->hp&&bluff<55){
            for(int j=0;j<3;j++)if(dmg(them,prior,them->m[j])>dmg(them,prior,them->m[k]))k=j;
        }else if(!safe&&style&&risk>=them->hp&&them->v<=us->v&&quick*2>=hit)k=2;
        // Stronger held-out opponent combines speed control and setup into
        // a priority finish. It chooses before any Challenge decision.
        if(style==6&&!safe&&k>=0){
            if((!mixed||them->m[3]==14)&&!them->stage&&risk*5<them->hp*3&&hit<us->hp&&quick)k=3;
            else if(risk>=them->hp&&them->v<=us->v&&quick)k=2;
        }
        int pick=-1;u8 slot=255;
        // Audit only: a faster minimum KO or a faster priority KO with
        // no lethal revealed counter. Never pass the opposing order to Reto.
        int best=peak(us,them,0),minQuick=dmg(us,them,98);
        int safeKO=(us->v>them->v && best>=them->hp &&
            (!them->seen[2] || dmg(them,us,98)*6<us->hp*5 || minQuick>=them->hp));
        if(switchChoice(NULL,us,them,&slot)){
            if(slot>=6||!team[12+slot].hp||team+12+slot==us)abort();
            if((int)turn-lastPivot<=2 && prior==team+12+slot)s[13]++;
            lastPivot=turn;s[4]++;leave(us);prior=us;us=team+12+slot;
        }else{
            AI ai={.self=us,.target=them,.selfPos=1,.type=1};
            for(int i=0;i<4;i++)ai.score[i]=ai.initial[i]=100;
            rankMoves(&ai);pick=0;
            for(int j=1;j<4;j++)if(ai.score[j]>ai.score[pick])pick=j;
            if(pick==2){s[5]++;if(dmg(us,them,98)<them->hp)s[6]++;}
        }
        if(safeKO){
            s[14]++;
            if(pick<0||dmg(us,them,us->m[pick])<them->hp)s[15]++;
        }
        if(k<0){leave(them);them=sub;swapped=turn;}
        int enteredHP=us->hp;
        int first=(pick==2)!=(k==2)?pick==2:us->v==them->v?flip:us->v>them->v;
        for(int j=0;j<2;j++){
            int side=first^j;Mon *x=side?us:them,*y=side?them:us;
            int idx=side?pick:k;
            if(idx<0||!x->hp||!y->hp)continue;
            x->seen[idx]=1;x->last=x->m[idx];
            if(x->last==45){if(y->drop<6)y->drop++;continue;}
            if(idx==3){if(x->stage<3)x->stage++;if(!side)s[7]++;continue;}
            y->hp-=dmg(x,y,x->last)*rolls[side^mirror]/100;
            if(y->hp<=0){y->hp=0;if(!side&&x->stage)s[8]++;}
        }
        if(pick<0){
            if(!us->hp)s[11]++;
            if((enteredHP-us->hp)*2>=enteredHP)s[12]++;
        }
        if(!them->hp){them=mixed?counter():reserve();if(!them)return 0;}
        if(!us->hp){
            u8 slots[6];int n=list(slots);if(!n)return 1;
            replacements(NULL,slots,n,them);
            if(slots[0]>=6||!team[12+slots[0]].hp)abort();
            us=team+12+slots[0];
        }
    }
    return 2;
}
int main(int argc,char **argv){
    init();int n=argc>1?atoi(argv[1]):10000,start=argc>2?atoi(argv[2]):310000;
    simRemix=argc>3&&atoi(argv[3]);
    puts("policy,wins,losses,draws,turns,switches,priority,nonlethal,enemy_setup,boosted_kos,won_both,lost_both,entry_ko,entry_lost_half,return_2t,safe_ko,skipped_ko");
    for(int style=0;style<8;style++){
        int s[16]={0};
        for(int i=start;i<start+n;i++){
            int x=play(i,0,style,s),y=play(i,1,style,s);s[x]++;s[y]++;
            if(x==y&&x<2)s[9+x]++;
        }
        if(style==7){
            fprintf(stderr,"Mode changes: %d. Turns by mode:",changes);
            for(int i=0;i<7;i++)fprintf(stderr," %d",used[i]);
            fprintf(stderr,"\n");
        }
        printf("%d",style);for(int j=0;j<16;j++)printf(",%d",s[j]);puts("");
    }
}
