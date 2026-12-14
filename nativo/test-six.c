// zig cc -O2 nativo/test-six.c -o local/six.exe
// Run local/six.exe 10000 310000 for 140,000 paired synthetic singles.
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
    for(int t=0;t<18;t++){
        for(int j=0;j<18;j++)chart[t][j]=3;
        for(int k=0;k<3;k++)for(const char *p=table[t][k];*p;p++)
            chart[t][*p>='a'?*p-'a'+10:*p-'0']=k==0?4:k==1?2:0;
        types[270+t]=types[300+t]=t;
    }
}
static int quality(Mon *x){return peak(x,us,0)-peak(us,x,1)+x->hp/4+10*(x->v>us->v);}
static Mon *reserve(void){
    Mon *best=NULL;
    for(Mon *p=team;p<team+6;p++)if(p!=them&&p->hp&&(!best||quality(p)>quality(best)))best=p;
    return best;
}
static void leave(Mon *x){x->last=x->stage=x->drop=0;}
static int play(int seed,int mirror,int style,int *s){
    memset(team,0,sizeof team);memset(roster,0,sizeof roster);memset(&memory,0,sizeof memory);
    state=seed;
    for(int i=0;i<12;i++){
        int id=(i%6)+12*((i/6)^mirror);
        Mon *x=team+id;x->id=id;x->hp=100;x->t=rnd()%18;x->v=50+rnd()%65;
        x->m[0]=270+x->t;x->m[1]=300+(x->t+1+rnd()%17)%18;x->m[2]=98;x->m[3]=(style==5&&id<6)?45:14;
        x->power[0]=34+rnd()%21;x->power[1]=23+rnd()%16;x->power[2]=13+rnd()%14;
    }
    us=team+12;them=team;
    int swapped=-5;Mon *prior=NULL;
    for(turn=1;turn<=100;turn++){
        s[3]++;roll=rnd();int bluff=rnd()%100,flip=rnd()%2;
        int rolls[2]={100+rnd()%18,100+rnd()%18};
        Mon *sub=reserve();
        int k=0;
        for(int j=1;j<3;j++)if(dmg(them,us,them->m[j])>dmg(them,us,them->m[k]))k=j;
        int quick=dmg(them,us,98),hit=peak(them,us,0),risk=peak(us,them,1);
        int safe=quick>=us->hp||(hit>=us->hp&&them->v>us->v);
        if(quick>=us->hp)k=2;
        else if(!safe&&style&&sub&&(int)turn-swapped>=2&&quality(sub)>quality(them)+(style==1?35:12)
              &&peak(us,sub,1)<sub->hp&&bluff>12)k=-1;
        else if(!safe&&style==5&&us->drop<2&&risk<them->hp)k=3;
        else if(!safe&&style>=2&&style!=5&&them->stage<2&&hit<us->hp&&risk*(style==3?2:3)<them->hp)k=3;
        else if(!safe&&style==4&&prior&&prior!=us&&prior->hp&&bluff<55){
            for(int j=0;j<3;j++)if(dmg(them,prior,them->m[j])>dmg(them,prior,them->m[k]))k=j;
        }else if(!safe&&style&&risk>=them->hp&&them->v<=us->v&&quick*2>=hit)k=2;
        // Stronger held-out opponent combines speed control and setup into
        // a priority finish. It chooses before any Challenge decision.
        if(style==6&&!safe&&k>=0){
            if(!them->stage&&risk*5<them->hp*3&&hit<us->hp&&quick)k=3;
            else if(risk>=them->hp&&them->v<=us->v&&quick)k=2;
        }
        int pick=-1;u8 slot=255;
        if(switchChoice(NULL,us,them,&slot)){
            if(slot>=6||!team[12+slot].hp||team+12+slot==us)abort();
            s[4]++;leave(us);prior=us;us=team+12+slot;
        }else{
            AI ai={.self=us,.target=them,.selfPos=1,.type=1};
            for(int i=0;i<4;i++)ai.score[i]=ai.initial[i]=100;
            rankMoves(&ai);pick=0;
            for(int j=1;j<4;j++)if(ai.score[j]>ai.score[pick])pick=j;
            if(pick==2){s[5]++;if(dmg(us,them,98)<them->hp)s[6]++;}
        }
        if(k<0){leave(them);them=sub;swapped=turn;}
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
        if(!them->hp){them=reserve();if(!them)return 0;}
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
    puts("policy,wins,losses,draws,turns,switches,priority,nonlethal,enemy_setup,boosted_kos,won_both,lost_both");
    for(int style=0;style<7;style++){
        int s[11]={0};
        for(int i=start;i<start+n;i++){
            int x=play(i,0,style,s),y=play(i,1,style,s);s[x]++;s[y]++;
            if(x==y&&x<2)s[9+x]++;
        }
        printf("%d",style);for(int j=0;j<11;j++)printf(",%d",s[j]);puts("");
    }
}
